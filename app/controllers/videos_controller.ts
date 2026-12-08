import { randomUUID } from 'node:crypto'
import { mkdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import type { HttpContext } from '@adonisjs/core/http'
import Video from '#models/video'
import { uploadVideoValidator, videoGenres } from '#validators/video'
import { videoStorageDirectory } from '#services/video_storage'
import { streamVideo } from '#services/video_stream'

export default class VideosController {
  /** GET: monta o formulário no servidor. */
  async create({ view }: HttpContext) {
    return view.render('pages/videos/create', {
      genres: [
        { value: '', name: 'Selecione um gênero' },
        ...videoGenres.map((genre) => ({ value: genre, name: genre })),
      ],
    })
  }

  /** POST: valida o formulário, guarda o arquivo e grava seus dados com o ORM. */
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
    const fileName = `${randomUUID()}.mp4`
    const directory = videoStorageDirectory()
    await mkdir(directory, { recursive: true })

    let savedVideo: Video
    try {
      await video.move(directory, { name: fileName })
      if (!video.fileName) throw new Error('Não foi possível armazenar o vídeo.')

      savedVideo = await Video.create({
        userId: author.id,
        title,
        synopsis,
        genre,
        fileName,
        originalName: path.basename(video.clientName).slice(0, 255),
        fileSize: video.size,
        choiceOneLabel: choiceOneLabel ?? null,
        choiceOneResult: choiceOneResult ?? null,
        choiceTwoLabel: choiceTwoLabel ?? null,
        choiceTwoResult: choiceTwoResult ?? null,
      })
    } catch (error) {
      // Se o banco falhar, não deixa um arquivo sem registro na pasta.
      await unlink(path.join(directory, fileName)).catch(() => {})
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
      .firstOrFail()
    return view.render('pages/videos/receipt', { video })
  }

  /** Página pública para assistir ao vídeo que já foi salvo no SQLite. */
  async show({ params, request, view, response }: HttpContext) {
    const video = await Video.query()
      .where('id', params.id)
      .preload('author', (query) => query.select(['id', 'fullName']))
      .first()
    if (!video) {
      response.status(404)
      return view.render('pages/stories/not_found')
    }
    const chosenPath = video.choices.find((choice) => choice.id === request.input('caminho'))
    return view.render('pages/videos/show', { video, chosenPath })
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
}
