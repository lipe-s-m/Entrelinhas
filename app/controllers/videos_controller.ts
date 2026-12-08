import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Video from '#models/video'
import VideoChoice from '#models/video_choice'
import { uploadVideoValidator, videoGenres } from '#validators/video'
import { removeVideoFile, storeVideoFile } from '#services/video_files'
import { streamVideo } from '#services/video_stream'
import { storyWriterEnabled } from '#services/story_writer'

export default class VideosController {
  /** GET: monta o formulário no servidor. */
  async create({ view }: HttpContext) {
    return view.render('pages/videos/create', {
      aiEnabled: storyWriterEnabled(),
      genres: [
        { value: '', name: 'Selecione um gênero' },
        ...videoGenres.map((genre) => ({ value: genre, name: genre })),
      ],
    })
  }

  /** POST: valida o formulário, guarda o arquivo e grava a cena inicial com o ORM. */
  async store({ request, auth, response, session }: HttpContext) {
    const {
      title,
      synopsis,
      genre,
      video,
      choiceOneLabel,
      choiceOneResult,
      choiceTwoLabel,
      choiceTwoResult,
    } = await request.validateUsing(uploadVideoValidator)
    const author = auth.getUserOrFail()
    const file = await storeVideoFile(video)

    let savedVideo: Video
    try {
      // Vídeo e escolhas são gravados juntos: se um falhar, nenhum fica no banco.
      savedVideo = await db.transaction(async (trx) => {
        const created = await Video.create(
          { userId: author.id, title, synopsis, genre, ...file },
          { client: trx }
        )
        // O validator garante que as quatro escolhas vêm juntas ou nenhuma vem.
        if (choiceOneLabel && choiceOneResult && choiceTwoLabel && choiceTwoResult) {
          await created.related('choices').createMany([
            { position: 1, label: choiceOneLabel, result: choiceOneResult },
            { position: 2, label: choiceTwoLabel, result: choiceTwoResult },
          ])
        }
        return created
      })
    } catch (error) {
      // Se o banco falhar, não deixa um arquivo sem registro na pasta.
      await removeVideoFile(file.fileName).catch(() => {})
      throw error
    }

    session.flash('success', 'Vídeo enviado e salvo com sucesso!')
    return response.redirect().toRoute('videos.receipt', { id: savedVideo.id })
  }

  /** Confirmação privada de envio, com os dados efetivamente gravados. */
  async receipt({ params, auth, view }: HttpContext) {
    const video = await Video.query()
      .where('id', params.id)
      .where('userId', auth.getUserOrFail().id)
      .preload('choices')
      .firstOrFail()
    return view.render('pages/videos/receipt', { video })
  }

  /**
   * Página pública de uma cena. ?caminho=1|2 mostra um final em texto;
   * ?escolha=<id> indica qual escolha trouxe a pessoa até aqui.
   */
  async show({ params, request, view, response }: HttpContext) {
    const video = await Video.query()
      .where('id', params.id)
      .preload('author', (query) => query.select(['id', 'fullName']))
      .preload('root', (query) => query.select(['id', 'title', 'userId']))
      .preload('choices', (query) => query.orderBy('position'))
      .first()
    if (!video) {
      response.status(404)
      return view.render('pages/errors/not_found')
    }

    const path = request.input('caminho')
    const chosenPath =
      typeof path === 'string'
        ? video.choices.find((choice) => !choice.leadsToScene && String(choice.position) === path)
        : undefined

    const from = request.input('escolha')
    const arrivedBy =
      typeof from === 'string' && /^\d{1,9}$/.test(from)
        ? await VideoChoice.query().where('id', from).where('targetVideoId', video.id).first()
        : null

    return view.render('pages/videos/show', { video, chosenPath, arrivedBy })
  }

  /** Os vídeos do catálogo podem ser assistidos sem login. */
  async publicFile(ctx: HttpContext) {
    const video = await Video.findOrFail(ctx.params.id)
    return streamVideo(video, ctx)
  }

  /** Entrega o MP4 ao player somente depois de verificar o autor. */
  async file({ params, auth, request, response }: HttpContext) {
    const video = await Video.query()
      .where('id', params.id)
      .where('userId', auth.getUserOrFail().id)
      .firstOrFail()

    return streamVideo(video, { request, response })
  }

  /**
   * DELETE: só o autor ou um administrador podem remover. Remover a cena inicial
   * remove a história inteira; remover uma cena seguinte apaga também as escolhas
   * que levavam a ela.
   */
  async destroy({ params, auth, request, response, session, view, logger }: HttpContext) {
    const user = auth.getUserOrFail()
    const video = await Video.find(params.id)
    if (!video) {
      response.status(404)
      return view.render('pages/errors/not_found')
    }
    if (!video.canBeRemovedBy(user)) {
      response.status(403)
      return view.render('pages/errors/forbidden', {
        title: 'Ação não permitida',
        message: 'Só o autor do vídeo ou um administrador pode removê-lo.',
      })
    }

    const removed = video.isOpening
      ? await Video.query().where('id', video.id).orWhere('rootVideoId', video.id)
      : [video]
    const ids = removed.map((item) => item.id)
    await db.transaction(async (trx) => {
      await VideoChoice.query({ client: trx })
        .whereIn('videoId', ids)
        .orWhereIn('targetVideoId', ids)
        .delete()
      // As cenas seguintes saem antes da inicial, que é referenciada por elas.
      await Video.query({ client: trx }).whereIn('id', ids).whereNotNull('rootVideoId').delete()
      await Video.query({ client: trx }).whereIn('id', ids).delete()
    })
    // O registro já saiu do catálogo; uma falha no disco não desfaz a remoção.
    for (const item of removed) {
      await removeVideoFile(item.fileName).catch((error) =>
        logger.warn({ err: error }, 'Não foi possível apagar o MP4')
      )
    }

    const scenes = removed.length - 1
    session.flash(
      'success',
      !video.isOpening
        ? `A cena "${video.title}" foi removida.`
        : scenes
          ? `A história "${video.title}" e ${scenes === 1 ? 'sua cena' : `suas ${scenes} cenas`} foram removidas.`
          : `O vídeo "${video.title}" foi removido.`
    )

    // origem=bo volta à lista administrativa; origem=historia, ao editor da história.
    const origin = request.input('origem')
    if (origin === 'bo' && user.isAdmin)
      return response.redirect().withQs(false).toRoute('backoffice.videos')
    if (origin === 'historia' && !video.isOpening)
      return response.redirect().withQs(false).toRoute('story.edit', { id: video.storyId })
    return response.redirect().withQs(false).toRoute('profile.show')
  }
}
