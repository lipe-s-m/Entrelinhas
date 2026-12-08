import { access, readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import Video from '#models/video'
import { videoStorageDirectory } from '#services/video_storage'
import { UserFactory } from '#database/factories/user_factory'
import { VideoFactory } from '#database/factories/video_factory'
import {
  type BrowserSession,
  createBrowserSession,
  csrfToken,
  loginWith,
} from '#tests/helpers/browser'

const password = 'SenhaTeste123!'

async function login(isAdmin = false) {
  const factory = isAdmin ? UserFactory.apply('admin') : UserFactory
  const user = await factory.merge({ fullName: 'Pessoa do perfil', password }).create()
  const { request, response } = await loginWith(user.email, password)
  if (response.status !== 302) throw new Error('Falha no login de teste')
  return { user, request }
}

async function fileExists(video: Video) {
  return access(path.join(videoStorageDirectory(), video.fileName)).then(
    () => true,
    () => false
  )
}

/** Envia o formulário de remoção como o navegador faria: POST com _method=DELETE. */
async function removeVideo(request: BrowserSession, page: string, video: Video) {
  const html = await (await request(page)).text()
  const action = `/videos/${video.id}?_method=DELETE`
  const form = html.match(
    new RegExp(`<form[^>]*action="${action.replace('?', '\\?')}"[\\s\\S]*?</form>`)
  )
  if (!form) throw new Error(`Formulário de remoção não encontrado em ${page}`)
  const origin = form[0].match(/name="origem" value="([^"]+)"/)?.[1]
  return request(action, {
    method: 'POST',
    body: new URLSearchParams({ _csrf: csrfToken(form[0]), ...(origin ? { origem: origin } : {}) }),
  })
}

async function submitProfile(request: BrowserSession, values: Record<string, string>) {
  const html = await (await request('/perfil/editar')).text()
  const response = await request('/perfil?_method=PUT', {
    method: 'POST',
    // O formulário sempre envia o campo de nome, mesmo vazio.
    body: new URLSearchParams({ _csrf: csrfToken(html), fullName: 'Pessoa do perfil', ...values }),
    headers: { Referer: '/perfil/editar' },
  })
  await response.arrayBuffer()
  return response
}

test.group('Meu perfil e editar perfil', (group) => {
  group.setup(() => testUtils.db().migrate())
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('exige login e é a página de entrada depois do login', async ({ assert }) => {
    const guest = await createBrowserSession()('/perfil')
    assert.equal(guest.status, 302)
    assert.equal(guest.headers.get('location'), '/login')
    await guest.arrayBuffer()

    const user = await UserFactory.merge({ password }).create()
    const { response } = await loginWith(user.email, password)
    assert.equal(response.headers.get('location'), '/perfil')
  })

  test('mostra os dados da conta e apenas os vídeos da própria pessoa', async ({ assert }) => {
    const { user, request } = await login()
    const mine = await VideoFactory.merge({ userId: user.id, title: 'Minha história' }).create()
    const other = await VideoFactory.with('author')
      .merge({ title: 'História de outra pessoa' })
      .create()

    const response = await request('/perfil')
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.include(html, 'Pessoa do perfil')
    assert.include(html, user.email)
    assert.include(html, 'Minha história')
    assert.include(html, `/videos/${mine.id}?_method=DELETE`)
    assert.include(html, '1 história')
    assert.notInclude(html, other.title)
    assert.notInclude(html, 'Abrir área administrativa')
  })

  test('atualiza nome e e-mail com mensagem de sucesso', async ({ assert }) => {
    const { user, request } = await login()
    const response = await submitProfile(request, {
      fullName: 'Nome Atualizado',
      email: 'novo-email@exemplo.test',
    })
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), '/perfil')

    await user.refresh()
    assert.equal(user.fullName, 'Nome Atualizado')
    assert.equal(user.email, 'novo-email@exemplo.test')
    const html = await (await request('/perfil')).text()
    assert.include(html, 'Perfil atualizado com sucesso!')
  })

  test('recusa e-mail de outra conta e mantém os dados', async ({ assert }) => {
    const { user, request } = await login()
    const other = await UserFactory.create()
    const response = await submitProfile(request, { fullName: 'Outro nome', email: other.email })
    assert.equal(response.status, 302)
    assert.notEqual(response.headers.get('location'), '/perfil')

    await user.refresh()
    assert.equal(user.fullName, 'Pessoa do perfil')
    const html = await (await request('/perfil/editar')).text()
    assert.include(html, 'Este e-mail já está em uso por outra conta.')
  })

  test('troca a senha somente com a senha atual correta', async ({ assert }) => {
    const { user, request } = await login()
    const newPassword = 'NovaSenha456!'

    await submitProfile(request, {
      email: user.email,
      currentPassword: 'senha-errada',
      newPassword,
      newPasswordConfirmation: newPassword,
    })
    const errorPage = await (await request('/perfil/editar')).text()
    assert.include(errorPage, 'A senha atual não confere.')
    assert.notInclude(errorPage, 'senha-errada')
    await user.refresh()
    assert.isTrue(await User.verifyCredentials(user.email, password).then(() => true))

    await submitProfile(request, { email: user.email, newPassword })
    assert.include(
      await (await request('/perfil/editar')).text(),
      'Informe a senha atual para trocar a senha.'
    )

    const response = await submitProfile(request, {
      email: user.email,
      currentPassword: password,
      newPassword,
      newPasswordConfirmation: newPassword,
    })
    assert.equal(response.headers.get('location'), '/perfil')
    const verified = await User.verifyCredentials(user.email, newPassword)
    assert.equal(verified.id, user.id)
  })

  test('escapa os dados atuais nos campos do formulário', async ({ assert }) => {
    const { user, request } = await login()
    user.fullName = '"><script>alert(1)</script>'
    await user.save()

    const html = await (await request('/perfil/editar')).text()
    assert.include(html, 'value="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;"')
    assert.notInclude(html, '<script>alert(1)</script>')
  })
})

test.group('Remover vídeo', (group) => {
  group.setup(() => testUtils.db().migrate())
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.teardown(async () => {
    const directory = videoStorageDirectory()
    const files = await readdir(directory).catch(() => [])
    await Promise.all(
      files
        .filter((name) => /^[a-f0-9-]+\.mp4$/.test(name))
        .map((name) => unlink(path.join(directory, name)))
    )
  })

  test('o autor remove o próprio vídeo, o registro e o arquivo', async ({ assert }) => {
    const { user, request } = await login()
    const video = await VideoFactory.merge({ userId: user.id }).create()
    assert.isTrue(await fileExists(video))

    const response = await removeVideo(request, `/videos/assistir/${video.id}`, video)
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), '/perfil')
    await response.arrayBuffer()

    assert.isNull(await Video.find(video.id))
    assert.isFalse(await fileExists(video))
    const html = await (await request('/perfil')).text()
    assert.include(html, `O vídeo &quot;${video.title}&quot; foi removido.`)
    const page = await request(`/videos/assistir/${video.id}`)
    assert.equal(page.status, 404)
    await page.arrayBuffer()
  })

  test('outra pessoa não vê o botão nem consegue remover', async ({ assert }) => {
    const video = await VideoFactory.with('author').create()
    const { request } = await login()

    const page = await (await request(`/videos/assistir/${video.id}`)).text()
    assert.notInclude(page, `/videos/${video.id}?_method=DELETE`)

    const response = await request(`/videos/${video.id}?_method=DELETE`, {
      method: 'POST',
      body: new URLSearchParams({ _csrf: csrfToken(await (await request('/perfil')).text()) }),
    })
    assert.equal(response.status, 403)
    assert.include(await response.text(), 'Só o autor do vídeo ou um administrador')
    assert.isNotNull(await Video.find(video.id))
    assert.isTrue(await fileExists(video))
  })

  test('visitante é enviado ao login', async ({ assert }) => {
    const video = await VideoFactory.with('author').create()
    const request = createBrowserSession()
    const token = csrfToken(await (await request('/login')).text())
    const response = await request(`/videos/${video.id}?_method=DELETE`, {
      method: 'POST',
      body: new URLSearchParams({ _csrf: token }),
    })
    assert.equal(response.status, 302)
    // O redirecionamento do Adonis preserva a query string (?_method=DELETE).
    assert.match(response.headers.get('location')!, /^\/login(\?|$)/)
    await response.arrayBuffer()
    assert.isNotNull(await Video.find(video.id))
  })

  test('administrador remove qualquer vídeo pelo BO e volta à lista', async ({ assert }) => {
    const video = await VideoFactory.with('author').merge({ title: 'Vídeo denunciado' }).create()
    const { request } = await login(true)

    const response = await removeVideo(request, '/bo/videos', video)
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), '/bo/videos')
    await response.arrayBuffer()

    assert.isNull(await Video.find(video.id))
    assert.isFalse(await fileExists(video))
    assert.notInclude(await (await request('/bo/videos')).text(), 'Vídeo denunciado</span>')
  })
})
