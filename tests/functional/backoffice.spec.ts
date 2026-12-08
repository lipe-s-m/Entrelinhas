import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import env from '#start/env'
import User from '#models/user'
import Video from '#models/video'

const paths = ['/bo', '/bo/usuarios', '/bo/videos']

function browserSession() {
  const cookies = new Map<string, string>()
  return async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers)
    headers.set('Accept', 'text/html')
    if (cookies.size) headers.set('Cookie', [...cookies].map(([k, v]) => `${k}=${v}`).join('; '))
    const response = await fetch(`http://localhost:${env.get('PORT')}${url}`, {
      ...options,
      headers,
      redirect: 'manual',
    })
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';', 1)[0]
      const index = pair.indexOf('=')
      cookies.set(pair.slice(0, index), pair.slice(index + 1))
    }
    return response
  }
}

function csrfToken(html: string) {
  const input = html.match(/<input[^>]*name=['"]_csrf['"][^>]*>/)?.[0]
  const token = input?.match(/value=['"]([^'"]+)['"]/)?.[1]
  if (!token) throw new Error('Formulário sem token CSRF')
  return token
}

async function login(isAdmin = false) {
  const user = await User.create({
    fullName: 'Pessoa do BO',
    email: `${randomUUID()}@example.test`,
    password: 'SenhaTeste123!',
    isAdmin,
  })
  const request = browserSession()
  const page = await request('/login')
  const response = await request('/login', {
    method: 'POST',
    body: new URLSearchParams({
      _csrf: csrfToken(await page.text()),
      email: user.email,
      password: 'SenhaTeste123!',
    }),
  })
  if (response.status !== 302) throw new Error('Falha no login')
  await response.arrayBuffer()
  return { user, request }
}

async function video(userId: number, title = 'Uma história do BO') {
  return Video.create({
    userId,
    title,
    genre: 'Aventura',
    fileSize: 1048576,
    synopsis: 'Uma história de teste para a listagem administrativa.',
    fileName: `${randomUUID()}.mp4`,
    originalName: 'original-privado.mp4',
  })
}

test.group('Backoffice', (group) => {
  group.setup(() => testUtils.db().migrate())
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('exige login em todas as rotas do BO', async ({ assert }) => {
    for (const path of paths) {
      const response = await browserSession()(path)
      assert.equal(response.status, 302)
      assert.equal(response.headers.get('location'), '/login')
      await response.arrayBuffer()
    }
  })

  test('bloqueia usuário comum, inclusive pela URL direta, sem expor as listagens', async ({
    assert,
  }) => {
    const { request, user } = await login()
    const entry = await video(user.id, 'Título que não pode vazar no bloqueio')
    for (const path of paths) {
      const response = await request(path)
      assert.equal(response.status, 403)
      const html = await response.text()
      assert.include(html, 'Acesso restrito')
      assert.notInclude(html, user.email)
      assert.notInclude(html, entry.title)
    }
    const dashboard = await (await request('/dashboard')).text()
    assert.notInclude(dashboard, 'Abrir área administrativa')
    assert.notInclude(dashboard, 'href="/bo/videos"')
  })

  test('lista usuários com permissão e data, escapando conteúdo e omitindo senhas', async ({
    assert,
  }) => {
    const { request } = await login(true)
    const person = await User.create({
      fullName: '<script>alert(1)</script>',
      email: 'pessoa-listada@example.test',
      password: 'SenhaSecreta123!',
    })
    const response = await request('/bo/usuarios')
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.include(html, person.email)
    assert.include(html, '&lt;script&gt;alert(1)&lt;/script&gt;')
    assert.notInclude(html, '<script>alert(1)</script>')
    assert.notInclude(html, person.password)
    assert.notInclude(html, 'SenhaSecreta123!')
    assert.include(html, 'Administrador')
    assert.include(html, person.createdAt.setZone('America/Sao_Paulo').toFormat('dd/MM/yyyy'))
    const landing = await request('/bo')
    assert.equal(landing.status, 302)
    assert.equal(landing.headers.get('location'), '/bo/videos')
    await landing.arrayBuffer()
    const dashboard = await (await request('/dashboard')).text()
    assert.include(dashboard, 'Abrir área administrativa')
  })

  test('lista vídeos reais, autor e link público, com estado vazio antes do envio', async ({
    assert,
  }) => {
    const { request, user } = await login(true)
    const empty = await request('/bo/videos')
    assert.equal(empty.status, 200)
    assert.include(await empty.text(), 'Nenhum vídeo enviado ainda.')
    const older = await video(user.id, 'Primeiro envio')
    const newest = await video(user.id, 'Segundo envio <img src=x onerror=alert(1)>')
    const response = await request('/bo/videos')
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.include(html, user.fullName!)
    assert.include(html, 'Aventura')
    assert.include(html, '1 MB')
    assert.include(html, `/videos/assistir/${newest.id}`)
    assert.include(html, '&lt;img src=x onerror=alert(1)&gt;')
    assert.notInclude(html, '<img src=x onerror=alert(1)>')
    assert.notInclude(html, newest.originalName)
    assert.notInclude(html, newest.fileName)
    assert.isTrue(html.indexOf('Segundo envio') < html.indexOf(older.title))
    assert.notInclude(html, 'A porta entre as árvores')
  })

  test('pagina usuários e vídeos em dez registros sem repetir os itens', async ({ assert }) => {
    const { request, user } = await login(true)
    for (let i = 1; i <= 11; i++) {
      await User.create({
        fullName: `Pessoa ${i}`,
        email: `pessoa-${i}@example.test`,
        password: 'SenhaTeste123!',
      })
      await video(user.id, `Vídeo paginado ${i}`)
    }
    for (const [path, latest, oldest] of [
      ['/bo/usuarios', 'pessoa-11@example.test', 'pessoa-1@example.test'],
      ['/bo/videos', 'Vídeo paginado 11', 'Vídeo paginado 1</span>'],
    ]) {
      const first = await (await request(path)).text()
      assert.include(first, latest)
      assert.notInclude(first, oldest)
      assert.include(first, `${path}?page=2`)
      assert.include(first, 'Página 1 de 2')
      const second = await (await request(`${path}?page=2`)).text()
      assert.notInclude(second, latest)
      assert.include(second, oldest)
      assert.include(second, 'Página 2 de 2')
    }
  })

  test('normaliza páginas inválidas e redireciona páginas além do final', async ({ assert }) => {
    const { request } = await login(true)
    for (const path of ['/bo/usuarios', '/bo/videos']) {
      for (const page of ['-1', '0', 'abc', '1.5', '99999999999999999999']) {
        const response = await request(`${path}?page=${page}`)
        assert.equal(response.status, 200)
        await response.arrayBuffer()
      }
      const response = await request(`${path}?page=999`)
      assert.equal(response.status, 302)
      assert.equal(response.headers.get('location'), `${path}?page=1`)
      await response.arrayBuffer()
    }
  })

  test('revogação de permissão vale na próxima requisição da mesma sessão', async ({ assert }) => {
    const { request, user } = await login(true)
    const allowed = await request('/bo/usuarios')
    assert.equal(allowed.status, 200)
    assert.equal(allowed.headers.get('cache-control'), 'private, no-store')
    await allowed.arrayBuffer()
    user.isAdmin = false
    await user.save()
    const blocked = await request('/bo/usuarios')
    assert.equal(blocked.status, 403)
    assert.include(await blocked.text(), 'Acesso restrito')
  })

  test('cadastro público não permite se tornar administrador enviando campos extras', async ({
    assert,
  }) => {
    const request = browserSession()
    const form = await request('/signup')
    const email = 'tentativa-admin@example.test'
    const response = await request('/signup', {
      method: 'POST',
      body: new URLSearchParams({
        _csrf: csrfToken(await form.text()),
        fullName: 'Conta comum',
        email,
        password: 'SenhaTeste123!',
        passwordConfirmation: 'SenhaTeste123!',
        isAdmin: 'true',
        is_admin: '1',
      }),
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    const user = await User.findByOrFail('email', email)
    assert.isFalse(Boolean(user.isAdmin))
    const forbidden = await request('/bo/usuarios')
    assert.equal(forbidden.status, 403)
    await forbidden.arrayBuffer()
  })
})
