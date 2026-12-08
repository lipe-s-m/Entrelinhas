import type { HttpContext } from '@adonisjs/core/http'
import { storyCatalog } from '#services/story_catalog'
import Video from '#models/video'

export default class StoriesController {
  /** GET / e GET /videos: busca e renderização feitas no servidor. */
  async index({ request, view }: HttpContext) {
    const search = String(request.input('q', '')).trim().slice(0, 100)
    const normalize = (text: string) =>
      text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('pt-BR')

    // preload busca os autores sem fazer uma consulta separada para cada vídeo.
    // Só as cenas iniciais representam histórias no catálogo.
    const videos = await Video.query()
      .whereNull('rootVideoId')
      .withCount('choices')
      .withCount('scenes')
      .preload('author', (query) => query.select(['id', 'fullName']))
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc')

    const uploadedStories = videos.map((video) => ({
      kind: 'video' as const,
      title: video.title,
      synopsis: video.synopsis,
      genre: video.genre,
      author: video.author?.fullName || 'Autor da comunidade',
      url: `/videos/assistir/${video.id}`,
      cover: null,
      duration: 'MP4',
      choicesCount: Number(video.$extras.choices_count),
      scenesCount: Number(video.$extras.scenes_count),
    }))
    const demoStories = storyCatalog.map((story) => ({
      ...story,
      kind: 'demo' as const,
      url: `/videos/${story.slug}`,
      choicesCount: story.choices.length,
      scenesCount: 0,
    }))
    const stories = [...uploadedStories, ...demoStories].filter((story) =>
      normalize(`${story.title} ${story.genre} ${story.synopsis}`).includes(normalize(search))
    )

    return view.render('pages/stories/index', { stories, search })
  }

  /** GET /videos/:slug: prepara os dados que a view Edge vai receber. */
  async show({ params, request, response, view }: HttpContext) {
    const story = storyCatalog.find((item) => item.slug === params.slug)
    if (!story) {
      response.status(404)
      return view.render('pages/errors/not_found')
    }

    const chosenPath = story.choices.find((choice) => choice.id === request.input('caminho'))
    return view.render('pages/stories/show', { story, chosenPath })
  }
}
