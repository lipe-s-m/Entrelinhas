import { access, readFile, readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import Video from '#models/video'
import VideoChoice from '#models/video_choice'
import { videoStorageDirectory } from '#services/video_storage'
import { UserFactory } from '#database/factories/user_factory'
import { VideoFactory } from '#database/factories/video_factory'
import { VideoChoiceFactory } from '#database/factories/video_choice_factory'
import {
  type BrowserSession,
  createBrowserSession,
  csrfToken,
  loginWith,
} from '#tests/helpers/browser'

const password = 'SenhaTeste123!'

async function login() {
  const user = await UserFactory.merge({ password }).create()
  const { request } = await loginWith(user.email, password)
  return { user, request }
}

/** Cena inicial "1" com as cenas "Floresta", "Estrada" e "Chegada" ainda sem ligações. */
async function storyOf(userId: number) {
  const opening = await VideoFactory.merge({ userId, title: 'A caminho da Rural' }).create()
  const scene = (title: string) =>
    VideoFactory.merge({ userId, title, rootVideoId: opening.id, genre: opening.genre }).create()
  return {
    opening,
    forest: await scene('Pela floresta'),
    road: await scene('Pela estrada'),
    ending: await scene('Chegada à Rural'),
  }
}

async function saveChoices(
  request: BrowserSession,
  openingId: number,
  sceneId: number,
  values: Record<string, string>
) {
  const page = `/meus-videos/${openingId}/cenas/${sceneId}/escolhas`
  const html = await (await request(page)).text()
  const response = await request(`${page}?_method=PUT`, {
    method: 'POST',
    body: new URLSearchParams({ _csrf: csrfToken(html), ...values }),
    headers: { Referer: page },
  })
  await response.arrayBuffer()
  return response
}

/** Envia o formulário de edição de cena (multipart, com _method=PUT, como o navegador). */
async function saveScene(
  request: BrowserSession,
  openingId: number,
  sceneId: number,
  values: Record<string, string>,
  video?: Uint8Array
) {
  const page = `/meus-videos/${openingId}/cenas/${sceneId}/editar`
  const form = new FormData()
  form.set('_csrf', csrfToken(await (await request(page)).text()))
  for (const [name, value] of Object.entries(values)) form.set(name, value)
  if (video)
    form.set('video', new Blob([new Uint8Array(video)], { type: 'video/mp4' }), 'cena-nova.mp4')
  const response = await request(`/meus-videos/${openingId}/cenas/${sceneId}?_method=PUT`, {
    method: 'POST',
    body: form,
    headers: { Referer: page },
  })
  await response.arrayBuffer()
  return response
}

const fileExists = (video: Video) =>
  access(path.join(videoStorageDirectory(), video.fileName)).then(
    () => true,
    () => false
  )

test.group('História ramificada', (group) => {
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

  test('o autor envia uma cena pelo editor e ela fica fora do catálogo', async ({ assert }) => {
    const { user, request } = await login()
    const opening = await VideoFactory.merge({ userId: user.id, title: 'Início' }).create()

    const editor = await request(`/meus-videos/${opening.id}/historia`)
    assert.equal(editor.status, 200)
    const form = new FormData()
    form.set('_csrf', csrfToken(await editor.text()))
    form.set('title', 'Pela floresta')
    form.set('synopsis', '')
    const bytes = await readFile(app.makePath('tests/fixtures/video-teste.mp4'))
    form.set('video', new Blob([new Uint8Array(bytes)], { type: 'video/mp4' }), 'cena.mp4')
    const response = await request(`/meus-videos/${opening.id}/cenas`, {
      method: 'POST',
      body: form,
    })
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), `/meus-videos/${opening.id}/historia`)
    await response.arrayBuffer()

    const scene = await Video.findByOrFail('title', 'Pela floresta')
    assert.equal(scene.rootVideoId, opening.id)
    assert.equal(scene.genre, opening.genre)
    assert.isTrue(await fileExists(scene))

    const editorHtml = await (await request(`/meus-videos/${opening.id}/historia`)).text()
    assert.include(editorHtml, 'Cenas ainda sem ligação')
    const catalog = await (await createBrowserSession()('/videos')).text()
    assert.include(catalog, 'Início')
    assert.notInclude(catalog, 'Pela floresta')
  })

  test('liga as escolhas, reencontra os caminhos e quem assiste chega ao fim', async ({
    assert,
  }) => {
    const { user, request } = await login()
    const { opening, forest, road, ending } = await storyOf(user.id)

    for (const [scene, values] of [
      [
        opening,
        {
          choiceOneLabel: 'Floresta',
          choiceOneTarget: `${forest.id}`,
          choiceTwoLabel: 'Estrada',
          choiceTwoTarget: `${road.id}`,
        },
      ],
      [
        forest,
        {
          choiceOneLabel: 'Correr',
          choiceOneTarget: `${ending.id}`,
          choiceTwoLabel: 'Descansar',
          choiceTwoTarget: 'texto',
          choiceTwoResult: 'Você perde a aula.',
        },
      ],
      [
        road,
        {
          choiceOneLabel: 'Pegar o ônibus',
          choiceOneTarget: `${ending.id}`,
          choiceTwoLabel: 'Voltar',
          choiceTwoTarget: 'texto',
          choiceTwoResult: 'Você volta para casa.',
        },
      ],
    ] as const) {
      const response = await saveChoices(request, opening.id, scene.id, values)
      assert.equal(response.headers.get('location'), `/meus-videos/${opening.id}/historia`)
    }
    assert.equal((await VideoChoice.query().where('targetVideoId', ending.id)).length, 2)

    const editor = await (await request(`/meus-videos/${opening.id}/historia`)).text()
    assert.notInclude(editor, 'Cenas ainda sem ligação')
    assert.include(editor, 'Parte 3')

    // Quem assiste segue Estrada → Pegar o ônibus → Chegada à Rural.
    const visitor = createBrowserSession()
    const start = await (await visitor(`/videos/assistir/${opening.id}`)).text()
    const toRoad = start.match(new RegExp(`href="(/videos/assistir/${road.id}\\?escolha=\\d+)"`))
    assert.exists(toRoad)
    const roadHtml = await (await visitor(toRoad![1])).text()
    assert.include(roadHtml, 'Você escolheu: Estrada')
    assert.include(roadHtml, 'A caminho da Rural')
    const toEnding = roadHtml.match(
      new RegExp(`href="(/videos/assistir/${ending.id}\\?escolha=\\d+)"`)
    )
    const endingHtml = await (await visitor(toEnding![1])).text()
    assert.include(endingHtml, 'Você escolheu: Pegar o ônibus')
    assert.include(endingHtml, 'Fim da história')

    // O outro caminho chega à mesma cena final.
    const forestHtml = await (await visitor(`/videos/assistir/${forest.id}`)).text()
    assert.match(forestHtml, new RegExp(`href="/videos/assistir/${ending.id}\\?escolha=\\d+"`))

    const catalog = await (await visitor('/videos')).text()
    assert.include(catalog, 'História ramificada · 4 cenas')
  })

  test('recusa ciclos e volta à cena inicial, sem alterar as escolhas', async ({ assert }) => {
    const { user, request } = await login()
    const { opening, forest, ending } = await storyOf(user.id)
    await VideoChoiceFactory.merge({
      videoId: forest.id,
      position: 1,
      targetVideoId: ending.id,
      result: null,
    }).create()
    await VideoChoiceFactory.merge({ videoId: forest.id, position: 2 }).create()

    const response = await saveChoices(request, opening.id, ending.id, {
      choiceOneLabel: 'Voltar à floresta',
      choiceOneTarget: `${forest.id}`,
      choiceTwoLabel: 'Recomeçar',
      choiceTwoTarget: `${opening.id}`,
    })
    assert.notEqual(response.headers.get('location'), `/meus-videos/${opening.id}/historia`)
    const html = await (
      await request(`/meus-videos/${opening.id}/cenas/${ending.id}/escolhas`)
    ).text()
    assert.include(html, 'criaria um ciclo')
    assert.include(html, 'Um caminho não pode voltar para a cena inicial.')
    assert.equal((await VideoChoice.query().where('videoId', ending.id)).length, 0)
  })

  test('só o autor abre o editor, e apenas pela cena inicial', async ({ assert }) => {
    const owner = await login()
    const { opening, forest } = await storyOf(owner.user.id)
    const stranger = await login()

    for (const [request, url] of [
      [stranger.request, `/meus-videos/${opening.id}/historia`],
      [stranger.request, `/meus-videos/${opening.id}/cenas/${forest.id}/escolhas`],
      [owner.request, `/meus-videos/${forest.id}/historia`],
    ] as const) {
      const response = await request(url)
      assert.equal(response.status, 404, url)
      await response.arrayBuffer()
    }
    const allowed = await owner.request(`/meus-videos/${opening.id}/historia`)
    assert.equal(allowed.status, 200)
    await allowed.arrayBuffer()
  })

  test('remover uma cena apaga as escolhas que levavam a ela', async ({ assert }) => {
    const { user, request } = await login()
    const { opening, forest, road } = await storyOf(user.id)
    await VideoChoiceFactory.merge({
      videoId: opening.id,
      position: 1,
      targetVideoId: forest.id,
      result: null,
    }).create()
    await VideoChoiceFactory.merge({
      videoId: opening.id,
      position: 2,
      targetVideoId: road.id,
      result: null,
    }).create()

    const editor = await (await request(`/meus-videos/${opening.id}/historia`)).text()
    const response = await request(`/videos/${forest.id}?_method=DELETE`, {
      method: 'POST',
      body: new URLSearchParams({ _csrf: csrfToken(editor), origem: 'historia' }),
    })
    assert.equal(response.headers.get('location'), `/meus-videos/${opening.id}/historia`)
    await response.arrayBuffer()

    assert.isNull(await Video.find(forest.id))
    assert.isFalse(await fileExists(forest))
    assert.equal((await VideoChoice.query().where('videoId', opening.id)).length, 1)
    assert.isNotNull(await Video.find(road.id))
  })

  test('remover a cena inicial apaga a história inteira e os arquivos', async ({ assert }) => {
    const { user, request } = await login()
    const story = await storyOf(user.id)
    await VideoChoiceFactory.merge({
      videoId: story.opening.id,
      position: 1,
      targetVideoId: story.forest.id,
      result: null,
    }).create()
    await VideoChoiceFactory.merge({
      videoId: story.forest.id,
      position: 1,
      targetVideoId: story.ending.id,
      result: null,
    }).create()

    const profile = await (await request('/perfil')).text()
    assert.include(profile, 'e suas 3 cenas seguintes')
    const response = await request(`/videos/${story.opening.id}?_method=DELETE`, {
      method: 'POST',
      body: new URLSearchParams({ _csrf: csrfToken(profile) }),
    })
    assert.equal(response.headers.get('location'), '/perfil')
    await response.arrayBuffer()

    for (const video of Object.values(story)) {
      assert.isNull(await Video.find(video.id))
      assert.isFalse(await fileExists(video))
    }
    assert.equal((await VideoChoice.query()).length, 0)
    assert.include(
      await (await request('/perfil')).text(),
      'A história &quot;A caminho da Rural&quot; e suas 3 cenas foram removidas.'
    )
  })

  test('edita título e descrição de uma cena sem perder as ligações', async ({ assert }) => {
    const { user, request } = await login()
    const { opening, forest } = await storyOf(user.id)
    await VideoChoiceFactory.merge({
      videoId: opening.id,
      position: 1,
      targetVideoId: forest.id,
      result: null,
    }).create()

    const response = await saveScene(request, opening.id, forest.id, {
      title: 'Pela floresta escura',
      synopsis: '',
    })
    assert.equal(response.headers.get('location'), `/meus-videos/${opening.id}/historia`)

    await forest.refresh()
    assert.equal(forest.title, 'Pela floresta escura')
    assert.equal(forest.synopsis, '')
    assert.lengthOf(await VideoChoice.query().where('targetVideoId', forest.id), 1)
    assert.include(
      await (await request(`/meus-videos/${opening.id}/historia`)).text(),
      'Cena &quot;Pela floresta escura&quot; atualizada.'
    )
  })

  test('a cena inicial muda título, sinopse e gênero, e as cenas acompanham o gênero', async ({
    assert,
  }) => {
    const { user, request } = await login()
    const { opening, forest, ending } = await storyOf(user.id)
    await saveScene(request, opening.id, opening.id, {
      title: 'A caminho da UFRRJ',
      synopsis: 'Um estudante atrasado encontra dois caminhos para a universidade.',
      genre: 'Comédia',
    })

    await opening.refresh()
    assert.equal(opening.title, 'A caminho da UFRRJ')
    assert.equal(opening.genre, 'Comédia')
    for (const scene of [forest, ending]) {
      await scene.refresh()
      assert.equal(scene.genre, 'Comédia')
    }
    assert.include(await (await createBrowserSession()('/videos')).text(), 'A caminho da UFRRJ')
  })

  test('troca o vídeo da cena e apaga o arquivo antigo', async ({ assert }) => {
    const { user, request } = await login()
    const { opening, road } = await storyOf(user.id)
    const oldFile = road.fileName
    const bytes = await readFile(app.makePath('tests/fixtures/video-teste.mp4'))

    await saveScene(
      request,
      opening.id,
      road.id,
      { title: road.title, synopsis: road.synopsis },
      bytes
    )

    await road.refresh()
    assert.notEqual(road.fileName, oldFile)
    assert.equal(road.fileSize, bytes.byteLength)
    assert.equal(road.originalName, 'cena-nova.mp4')
    assert.isTrue(await fileExists(road))
    const stillThere = await access(path.join(videoStorageDirectory(), oldFile)).then(
      () => true,
      () => false
    )
    assert.isFalse(stillThere)
  })

  test('valida a sinopse da cena inicial e mantém os dados', async ({ assert }) => {
    const { user, request } = await login()
    const { opening } = await storyOf(user.id)
    const response = await saveScene(request, opening.id, opening.id, {
      title: 'Novo título',
      synopsis: 'curta',
      genre: 'Drama',
    })
    assert.notEqual(response.headers.get('location'), `/meus-videos/${opening.id}/historia`)

    await opening.refresh()
    assert.equal(opening.title, 'A caminho da Rural')
    const html = await (
      await request(`/meus-videos/${opening.id}/cenas/${opening.id}/editar`)
    ).text()
    assert.include(html, 'Use pelo menos 10 caracteres em descrição.')
    assert.include(html, 'value="Novo título"')
  })

  test('outra pessoa não abre nem salva a edição de cena', async ({ assert }) => {
    const owner = await login()
    const { opening, forest } = await storyOf(owner.user.id)
    const stranger = await login()

    const page = await stranger.request(`/meus-videos/${opening.id}/cenas/${forest.id}/editar`)
    assert.equal(page.status, 404)
    await page.arrayBuffer()

    const form = new FormData()
    form.set('_csrf', csrfToken(await (await stranger.request('/perfil')).text()))
    form.set('title', 'Invadida')
    const response = await stranger.request(
      `/meus-videos/${opening.id}/cenas/${forest.id}?_method=PUT`,
      {
        method: 'POST',
        body: form,
      }
    )
    assert.equal(response.status, 404)
    await response.arrayBuffer()
    await forest.refresh()
    assert.equal(forest.title, 'Pela floresta')
  })
})
