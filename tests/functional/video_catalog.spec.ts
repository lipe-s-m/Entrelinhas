import { randomUUID } from 'node:crypto'
import { copyFile, mkdir, readFile, unlink } from 'node:fs/promises'
import path from 'node:path'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import env from '#start/env'
import testUtils from '@adonisjs/core/services/test_utils'
import User from '#models/user'
import Video from '#models/video'
import { videoStorageDirectory } from '#services/video_storage'

const createdFiles: string[] = []
const request = (url: string, headers: RequestInit['headers'] = {}) =>
  fetch(`http://localhost:${env.get('PORT')}${url}`, { headers, redirect: 'manual' })

async function createVideo(
  values: { title?: string; synopsis?: string; genre?: string; fileExists?: boolean } = {}
) {
  const author = await User.create({
    fullName: 'Autora do catálogo',
    email: `${randomUUID()}@example.test`,
    password: 'SenhaTeste123!',
  })
  const fileName = `${randomUUID()}.mp4`
  const bytes = await readFile(app.makePath('tests/fixtures/video-teste.mp4'))
  if (values.fileExists !== false) {
    const directory = videoStorageDirectory()
    await mkdir(directory, { recursive: true })
    const destination = path.join(directory, fileName)
    await copyFile(app.makePath('tests/fixtures/video-teste.mp4'), destination)
    createdFiles.push(destination)
  }
  const video = await Video.create({
    userId: author.id,
    title: values.title ?? 'O céu da floresta',
    synopsis: values.synopsis ?? 'Uma viajante encontra um mapa de estrelas perto de uma montanha.',
    genre: values.genre ?? 'Fantasia',
    fileName,
    originalName: 'arquivo-original-do-autor.mp4',
    fileSize: bytes.byteLength,
  })
  return { video, author, bytes }
}

test.group('Catálogo público de vídeos', (group) => {
  group.setup(() => testUtils.db().migrate())
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.teardown(async () => {
    await Promise.all(createdFiles.splice(0).map((file) => unlink(file)))
  })

  test('lista os envios no catálogo e na página inicial, começando pelo mais recente', async ({
    assert,
  }) => {
    const first = await createVideo({ title: 'Primeira história do catálogo' })
    const second = await createVideo({ title: 'Segunda história do catálogo' })
    for (const url of ['/', '/videos']) {
      const response = await request(url)
      assert.equal(response.status, 200)
      const html = await response.text()
      assert.include(html, first.video.title)
      assert.include(html, `/videos/assistir/${first.video.id}`)
      assert.include(html, 'Autora do catálogo')
      assert.notInclude(html, first.author.email)
      assert.isTrue(html.indexOf(second.video.title) < html.indexOf(first.video.title))
    }
  })

  test('busca por título sem acentos, gênero e sinopse, com estado vazio', async ({ assert }) => {
    const { video } = await createVideo({ genre: 'Ficção científica' })
    for (const search of ['CEU', 'ficcao cientifica', 'mapa de estrelas']) {
      const response = await request(`/videos?q=${encodeURIComponent(search)}`)
      assert.equal(response.status, 200)
      assert.include(await response.text(), `/videos/assistir/${video.id}`)
    }
    const empty = await request('/videos?q=palavra-inexistente-xyz')
    assert.equal(empty.status, 200)
    assert.include(await empty.text(), 'Nenhuma história por aqui')
  })

  test('mostra detalhes e reproduz o MP4 sem login, sem expor dados privados do autor', async ({
    assert,
  }) => {
    const { video, author, bytes } = await createVideo({
      title: 'Aventura <script>alert(1)</script>',
    })
    const detail = await request(`/videos/assistir/${video.id}`)
    assert.equal(detail.status, 200)
    const html = await detail.text()
    assert.include(html, `<video`)
    assert.include(html, `/videos/assistir/${video.id}/arquivo`)
    assert.include(html, 'Aventura &lt;script&gt;')
    assert.notInclude(html, '<script>alert(1)</script>')
    assert.notInclude(html, author.email)
    assert.notInclude(html, video.originalName)
    assert.notInclude(html, 'O que Lia deve fazer?')
    const stream = await request(`/videos/assistir/${video.id}/arquivo`)
    assert.equal(stream.status, 200)
    assert.include(stream.headers.get('content-type') ?? '', 'video/mp4')
    assert.deepEqual(new Uint8Array(await stream.arrayBuffer()), new Uint8Array(bytes))
    const range = await request(`/videos/assistir/${video.id}/arquivo`, { Range: 'bytes=0-31' })
    assert.equal(range.status, 206)
    assert.equal((await range.arrayBuffer()).byteLength, 32)
  })

  test('responde 404 para vídeo inexistente e arquivo ausente', async ({ assert }) => {
    const absent = await request('/videos/assistir/999999999')
    assert.equal(absent.status, 404)
    assert.include(await absent.text(), 'Essa história ainda')
    const { video } = await createVideo({ fileExists: false })
    const missingFile = await request(`/videos/assistir/${video.id}/arquivo`)
    assert.equal(missingFile.status, 404)
    assert.include(await missingFile.text(), 'Arquivo de vídeo não encontrado.')
  })
})
