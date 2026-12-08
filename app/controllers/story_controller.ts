import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { errors } from '@vinejs/vine'
import Video from '#models/video'
import VideoChoice from '#models/video_choice'
import {
  openingUpdateValidator,
  sceneChoicesValidator,
  sceneUpdateValidator,
  sceneUploadValidator,
} from '#validators/story'
import { videoGenres } from '#validators/video'
import { removeVideoFile, storeVideoFile } from '#services/video_files'
import { maxStoryParts, planSceneChoices, scenePart } from '#services/story_graph'
import { loadAuthorStory } from '#services/story_loader'
import { storyWriterEnabled } from '#services/story_writer'

/** Editor da história ramificada: só o autor monta as cenas e liga as escolhas. */
export default class StoryController {
  private notFound({ response, view }: HttpContext) {
    response.status(404)
    return view.render('pages/errors/not_found')
  }

  /** GET /meus-videos/:id/historia: visão geral das cenas, partes e ligações. */
  async edit(ctx: HttpContext) {
    const story = await loadAuthorStory(ctx.auth.getUserOrFail(), ctx.params.id)
    if (!story) return this.notFound(ctx)

    const parts = scenePart(story.graph)
    const titles = Object.fromEntries(story.scenes.map((scene) => [scene.id, scene.title]))
    return ctx.view.render('pages/story/edit', { ...story, parts, titles, maxStoryParts })
  }

  /** POST /meus-videos/:id/cenas: envia uma nova cena para a história. */
  async storeScene(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const story = await loadAuthorStory(user, ctx.params.id)
    if (!story) return this.notFound(ctx)

    const { title, synopsis, video } = await ctx.request.validateUsing(sceneUploadValidator)
    const file = await storeVideoFile(video)
    try {
      await Video.create({
        userId: user.id,
        rootVideoId: story.opening.id,
        title,
        synopsis: synopsis ?? '',
        genre: story.opening.genre,
        ...file,
      })
    } catch (error) {
      await removeVideoFile(file.fileName).catch(() => {})
      throw error
    }

    ctx.session.flash('success', `Cena "${title}" adicionada. Agora ligue uma escolha até ela.`)
    return ctx.response.redirect().withQs(false).toRoute('story.edit', { id: story.opening.id })
  }

  /** GET /meus-videos/:id/cenas/:sceneId/editar: título, descrição e, opcionalmente, o vídeo. */
  async editScene(ctx: HttpContext) {
    const story = await loadAuthorStory(ctx.auth.getUserOrFail(), ctx.params.id)
    const scene = story?.scenes.find((item) => item.id === Number(ctx.params.sceneId))
    if (!story || !scene) return this.notFound(ctx)

    return ctx.view.render('pages/story/scene_edit', {
      opening: story.opening,
      scene,
      genres: videoGenres.map((genre) => ({ value: genre, name: genre })),
    })
  }

  /**
   * PUT /meus-videos/:id/cenas/:sceneId: salva os textos e, se veio um MP4 novo, troca o
   * arquivo. Na cena inicial também muda o gênero, que as outras cenas acompanham.
   */
  async updateScene(ctx: HttpContext) {
    const story = await loadAuthorStory(ctx.auth.getUserOrFail(), ctx.params.id)
    const scene = story?.scenes.find((item) => item.id === Number(ctx.params.sceneId))
    if (!story || !scene) return this.notFound(ctx)

    const isOpening = scene.id === story.opening.id
    // Só a cena inicial tem gênero no formulário; as seguintes herdam o dela.
    const { title, synopsis, video, genre } = isOpening
      ? await ctx.request.validateUsing(openingUpdateValidator)
      : { ...(await ctx.request.validateUsing(sceneUpdateValidator)), genre: undefined }

    // O MP4 novo é gravado antes; o antigo só sai depois que o banco aponta para o novo.
    const previousFile = scene.fileName
    const newFile = video ? await storeVideoFile(video) : null
    try {
      await db.transaction(async (trx) => {
        scene.useTransaction(trx)
        scene.merge({ title, synopsis: synopsis ?? '', ...newFile })
        if (genre) {
          scene.genre = genre
          await Video.query({ client: trx }).where('rootVideoId', scene.id).update({ genre })
        }
        await scene.save()
      })
    } catch (error) {
      if (newFile) await removeVideoFile(newFile.fileName).catch(() => {})
      throw error
    }
    if (newFile)
      await removeVideoFile(previousFile).catch((error) =>
        ctx.logger.warn({ err: error }, 'Não foi possível apagar o MP4 substituído')
      )

    ctx.session.flash(
      'success',
      newFile
        ? `Cena "${scene.title}" atualizada com o vídeo novo.`
        : `Cena "${scene.title}" atualizada.`
    )
    return ctx.response.redirect().withQs(false).toRoute('story.edit', { id: story.opening.id })
  }

  /** GET /meus-videos/:id/cenas/:sceneId/escolhas: formulário das duas escolhas da cena. */
  async editChoices(ctx: HttpContext) {
    const story = await loadAuthorStory(ctx.auth.getUserOrFail(), ctx.params.id)
    const scene = story?.scenes.find((item) => item.id === Number(ctx.params.sceneId))
    if (!story || !scene) return this.notFound(ctx)

    // A cena inicial e a própria cena nunca são destinos possíveis.
    const destinations = story.scenes.filter(
      (item) => item.id !== scene.id && item.id !== story.opening.id
    )
    return ctx.view.render('pages/story/choices', {
      opening: story.opening,
      scene,
      destinations,
      aiEnabled: storyWriterEnabled(),
    })
  }

  /** PUT /meus-videos/:id/cenas/:sceneId/escolhas: valida o grafo e substitui as escolhas. */
  async updateChoices(ctx: HttpContext) {
    const story = await loadAuthorStory(ctx.auth.getUserOrFail(), ctx.params.id)
    const scene = story?.scenes.find((item) => item.id === Number(ctx.params.sceneId))
    if (!story || !scene) return this.notFound(ctx)

    const data = await ctx.request.validateUsing(sceneChoicesValidator)
    // As ligações atuais desta cena serão substituídas, então não entram na conferência.
    const graph = {
      ...story.graph,
      links: story.graph.links.filter((link) => link.from !== scene.id),
    }
    const { choices, errors: problems } = planSceneChoices(graph, scene.id, [
      { label: data.choiceOneLabel, target: data.choiceOneTarget, result: data.choiceOneResult },
      { label: data.choiceTwoLabel, target: data.choiceTwoTarget, result: data.choiceTwoResult },
    ])
    if (problems.length) throw new errors.E_VALIDATION_ERROR(problems)

    await db.transaction(async (trx) => {
      await VideoChoice.query({ client: trx }).where('videoId', scene.id).delete()
      if (choices.length)
        await VideoChoice.createMany(
          choices.map((choice) => ({ videoId: scene.id, ...choice })),
          { client: trx }
        )
    })

    ctx.session.flash(
      'success',
      choices.length
        ? `Escolhas da cena "${scene.title}" salvas.`
        : `A cena "${scene.title}" agora é um final.`
    )
    return ctx.response.redirect().withQs(false).toRoute('story.edit', { id: story.opening.id })
  }
}
