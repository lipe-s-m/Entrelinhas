import { randomUUID } from 'node:crypto'
import { readFile, readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import Video from '#models/video'
import { videoStorageDirectory } from '#services/video_storage'

// Exercita o HTTP real (cookies, CSRF, multipart, banco e arquivo), sem dependências extras.
function createBrowserSession() {
  const cookies = new Map<string, string>()
  return async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers)
    headers.set('Accept', 'text/html')
    if (cookies.size)
      headers.set('Cookie', [...cookies].map(([key, value]) => `${key}=${value}`).join('; '))
    const response = await fetch(`http://localhost:${env.get('PORT')}${url}`, {
      ...options,
      headers,
      redirect: 'manual',
    })
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';', 1)[0]
      const separator = pair.indexOf('=')
      cookies.set(pair.slice(0, separator), pair.slice(separator + 1))
    }
    return response
  }
}

function csrfToken(html: string) {
  const input = html.match(/<input[^>]*name=['"]_csrf['"][^>]*>/)?.[0]
  const value = input?.match(/value=['"]([^'"]+)['"]/)?.[1]
  if (!value) throw new Error('Campo CSRF não encontrado no formulário')
  return value
}

async function login() {
  const user = await User.create({
    fullName: 'Pessoa de teste',
    email: `${randomUUID()}@example.test`,
    password: 'SenhaTeste123!',
  })
  const request = createBrowserSession()
  const loginPage = await request('/login')
  const token = csrfToken(await loginPage.text())
  const response = await request('/login', {
    method: 'POST',
    body: new URLSearchParams({ _csrf: token, email: user.email, password: 'SenhaTeste123!' }),
  })
  if (response.status !== 302) throw new Error('Falha no login de teste')
  await response.arrayBuffer()
  return { request, user }
}

async function uploadForm(
  request: ReturnType<typeof createBrowserSession>,
  values: {
    title?: string
    synopsis?: string
    genre?: string
    bytes?: Uint8Array
    name?: string
    choices?: Record<string, string>
  } = {}
) {
  const page = await request('/videos/enviar')
  const form = new FormData()
  form.set('_csrf', csrfToken(await page.text()))
  form.set('title', values.title ?? 'Uma aventura de teste')
  form.set(
    'synopsis',
    values.synopsis ?? 'Uma personagem encontra uma porta misteriosa no meio da floresta.'
  )
  form.set('genre', values.genre ?? 'Fantasia')
  for (const [name, value] of Object.entries(values.choices ?? {})) form.set(name, value)
  if (values.bytes)
    form.set(
      'video',
      new Blob([new Uint8Array(values.bytes)], { type: 'video/mp4' }),
      values.name ?? 'aventura.mp4'
    )
  return form
}

test.group('Envio de vídeos', (group) => {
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

  test('exige login para acessar o formulário', async ({ assert }) => {
    const response = await createBrowserSession()('/videos/enviar')
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), '/login')
    await response.arrayBuffer()
  })

  test('rejeita um arquivo de texto renomeado para MP4 sem gravar vídeo', async ({ assert }) => {
    const { request } = await login()
    const form = await uploadForm(request, {
      bytes: new TextEncoder().encode('isto não é um vídeo'),
      name: 'falso.mp4',
    })
    const response = await request('/videos', {
      method: 'POST',
      body: form,
      headers: { Referer: `http://localhost:${env.get('PORT')}/videos/enviar` },
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    assert.lengthOf(await Video.all(), 0)
    const html = await (await request('/videos/enviar')).text()
    assert.include(html, 'Envie um vídeo no formato MP4.')
  })

  test('mantém os textos escapados quando o formulário é inválido', async ({ assert }) => {
    const { request } = await login()
    const form = await uploadForm(request, {
      title: 'ab',
      synopsis: '</textarea><script>alert(1)</script>',
      genre: 'Gênero inexistente',
    })
    const response = await request('/videos', {
      method: 'POST',
      body: form,
      headers: { Referer: `http://localhost:${env.get('PORT')}/videos/enviar` },
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    const html = await (await request('/videos/enviar')).text()
    assert.include(html, 'Use pelo menos 3 caracteres')
    assert.include(html, 'Selecione um dos gêneros disponíveis.')
    assert.include(html, '&lt;/textarea&gt;&lt;script&gt;')
    assert.notInclude(html, '<script>alert(1)</script>')
    assert.lengthOf(await Video.all(), 0)
  })

  test('salva um MP4 real, reproduz o arquivo e restringe acesso ao autor', async ({ assert }) => {
    const { request, user } = await login()
    const uploadPage = await (await request('/videos/enviar')).text()
    assert.include(uploadPage, 'data-video-upload="true"')
    assert.include(uploadPage, 'data-video-file="true"')
    assert.lengthOf(uploadPage.match(/data-choice-text="true"/g) ?? [], 4)
    const bytes = new Uint8Array(await readFile(app.makePath('tests/fixtures/video-teste.mp4')))
    const response = await request('/videos', {
      method: 'POST',
      body: await uploadForm(request, { bytes }),
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    const video = await Video.query().where('userId', user.id).firstOrFail()
    assert.equal(response.headers.get('location'), `/meus-videos/${video.id}`)
    assert.equal(video.title, 'Uma aventura de teste')
    assert.equal(video.fileSize, bytes.byteLength)
    // Um envio concluído já aparece para visitantes, sem precisar reenviar.
    const catalog = await createBrowserSession()('/videos')
    assert.equal(catalog.status, 200)
    assert.include(await catalog.text(), `/videos/assistir/${video.id}`)
    assert.match(video.fileName, /^[a-f0-9-]+\.mp4$/)
    assert.deepEqual(
      new Uint8Array(await readFile(path.join(videoStorageDirectory(), video.fileName))),
      bytes
    )
    const receipt = await request(`/meus-videos/${video.id}`)
    assert.equal(receipt.status, 200)
    assert.include(await receipt.text(), 'Seu vídeo foi salvo!')
    const stream = await request(`/meus-videos/${video.id}/arquivo`)
    assert.equal(stream.status, 200)
    assert.include(stream.headers.get('content-type') ?? '', 'video/mp4')
    assert.deepEqual(new Uint8Array(await stream.arrayBuffer()), bytes)
    const range = await request(`/meus-videos/${video.id}/arquivo`, {
      headers: { Range: 'bytes=0-31' },
    })
    assert.equal(range.status, 206)
    assert.equal((await range.arrayBuffer()).byteLength, 32)
    const suffix = await request(`/meus-videos/${video.id}/arquivo`, {
      headers: { Range: 'bytes=-8' },
    })
    assert.equal(suffix.status, 206)
    assert.deepEqual(new Uint8Array(await suffix.arrayBuffer()), bytes.slice(-8))
    const invalidRange = await request(`/meus-videos/${video.id}/arquivo`, {
      headers: { Range: 'bytes=999999999-' },
    })
    assert.equal(invalidRange.status, 416)
    await invalidRange.arrayBuffer()
    const other = await login()
    const forbiddenReceipt = await other.request(`/meus-videos/${video.id}`)
    assert.equal(forbiddenReceipt.status, 404)
    await forbiddenReceipt.arrayBuffer()
    const forbiddenFile = await other.request(`/meus-videos/${video.id}/arquivo`)
    assert.equal(forbiddenFile.status, 404)
    await forbiddenFile.arrayBuffer()
  })

  test('salva duas escolhas e mostra apenas o resultado escolhido para cada visitante', async ({
    assert,
  }) => {
    const { request } = await login()
    const bytes = new Uint8Array(await readFile(app.makePath('tests/fixtures/video-teste.mp4')))
    const choices = {
      choiceOneLabel: '  Entrar na floresta <script>  ',
      choiceOneResult: 'Você encontra um mapa.\n<script>alert(1)</script>',
      choiceTwoLabel: 'Voltar para a estrada',
      choiceTwoResult: 'Você encontra um ônibus para a universidade.',
    }
    const response = await request('/videos', {
      method: 'POST',
      body: await uploadForm(request, { bytes, choices }),
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    const video = await Video.firstOrFail()
    assert.equal(video.choiceOneLabel, choices.choiceOneLabel.trim())
    assert.equal(video.choiceTwoResult, choices.choiceTwoResult)
    assert.lengthOf(video.choices, 2)
    const url = `/videos/assistir/${video.id}`
    const visitor = createBrowserSession()
    const initial = await visitor(url)
    assert.equal(initial.status, 200)
    const html = await initial.text()
    assert.include(html, 'Qual caminho você escolhe?')
    assert.include(html, 'Entrar na floresta &lt;script&gt;')
    assert.notInclude(html, 'Você encontra um mapa.')
    assert.notInclude(html, choices.choiceTwoResult)
    const first = await visitor(`${url}?caminho=1`)
    assert.equal(first.status, 200)
    const firstHtml = await first.text()
    assert.include(firstHtml, 'Você encontra um mapa.')
    assert.include(firstHtml, '&lt;script&gt;alert(1)&lt;/script&gt;')
    assert.notInclude(firstHtml, '<script>alert(1)</script>')
    assert.notInclude(firstHtml, choices.choiceTwoResult)
    const second = await createBrowserSession()(`${url}?caminho=2`)
    assert.equal(second.status, 200)
    const secondHtml = await second.text()
    assert.include(secondHtml, choices.choiceTwoResult)
    assert.notInclude(secondHtml, 'Você encontra um mapa.')
    for (const query of ['', '?caminho=999', '?caminho[]=1']) {
      const clean = await visitor(`${url}${query}`)
      assert.equal(clean.status, 200)
      const cleanHtml = await clean.text()
      assert.notInclude(cleanHtml, 'Você encontra um mapa.')
      assert.notInclude(cleanHtml, choices.choiceTwoResult)
    }
    const catalog = await createBrowserSession()('/videos')
    assert.equal(catalog.status, 200)
    const uploadedCard = (await catalog.text())
      .match(/<article[\s\S]*?<\/article>/g)
      ?.find((card) => card.includes(`/videos/assistir/${video.id}`))
    assert.match(uploadedCard ?? '', /2\s+escolhas/)
    const receipt = await request(`/meus-videos/${video.id}`)
    assert.include(await receipt.text(), 'As duas escolhas e seus resultados foram salvos.')
  })

  test('rejeita escolhas incompletas e preserva os textos escapados no formulário', async ({
    assert,
  }) => {
    const { request } = await login()
    const bytes = new Uint8Array(await readFile(app.makePath('tests/fixtures/video-teste.mp4')))
    const response = await request('/videos', {
      method: 'POST',
      body: await uploadForm(request, {
        bytes,
        choices: {
          choiceOneLabel: 'Seguir pela floresta',
          choiceOneResult: '</textarea><script>alert(1)</script>',
          choiceTwoLabel: '  ',
          choiceTwoResult: '',
        },
      }),
      headers: { Referer: `http://localhost:${env.get('PORT')}/videos/enviar` },
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    assert.lengthOf(await Video.all(), 0)
    const html = await (await request('/videos/enviar')).text()
    assert.include(html, 'o texto da escolha 2')
    assert.include(html, 'o resultado da escolha 2')
    assert.include(html, 'Seguir pela floresta')
    assert.include(html, '&lt;/textarea&gt;&lt;script&gt;')
    assert.notInclude(html, '<script>alert(1)</script>')
  })

  test('aceita os quatro campos de escolha vazios ou só com espaços', async ({ assert }) => {
    const { request } = await login()
    const bytes = new Uint8Array(await readFile(app.makePath('tests/fixtures/video-teste.mp4')))
    const response = await request('/videos', {
      method: 'POST',
      body: await uploadForm(request, {
        bytes,
        choices: {
          choiceOneLabel: '',
          choiceOneResult: '  ',
          choiceTwoLabel: ' ',
          choiceTwoResult: '',
        },
      }),
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    const video = await Video.firstOrFail()
    assert.isNull(video.choiceOneLabel)
    assert.isNull(video.choiceTwoResult)
    assert.lengthOf(video.choices, 0)
    const html = await (
      await createBrowserSession()(`/videos/assistir/${video.id}?caminho=1`)
    ).text()
    assert.notInclude(html, 'Qual caminho você escolhe?')
    assert.notInclude(html, 'Seu caminho continua')
  })

  test('limita o tamanho dos textos das escolhas no servidor', async ({ assert }) => {
    const { request } = await login()
    const bytes = new Uint8Array(await readFile(app.makePath('tests/fixtures/video-teste.mp4')))
    const response = await request('/videos', {
      method: 'POST',
      body: await uploadForm(request, {
        bytes,
        choices: {
          choiceOneLabel: 'a'.repeat(121),
          choiceOneResult: 'b'.repeat(2001),
          choiceTwoLabel: 'Outra escolha',
          choiceTwoResult: 'Outro resultado.',
        },
      }),
      headers: { Referer: `http://localhost:${env.get('PORT')}/videos/enviar` },
    })
    assert.equal(response.status, 302)
    await response.arrayBuffer()
    assert.lengthOf(await Video.all(), 0)
    const html = await (await request('/videos/enviar')).text()
    assert.include(html, 'Use no máximo 120 caracteres')
    assert.include(html, 'Use no máximo 2000 caracteres')
  })
})
