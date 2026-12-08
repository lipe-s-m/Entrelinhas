import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Video from '#models/video'

const perPage = 10

function pageNumber(value: unknown) {
  const page = typeof value === 'string' ? Number(value) : NaN
  return Number.isSafeInteger(page) && page > 0 && page <= 1000000 ? page : 1
}

export default class BackofficeController {
  async users({ request, response, view }: HttpContext) {
    const users = await User.query()
      .select(['id', 'fullName', 'email', 'isAdmin', 'createdAt'])
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc')
      .paginate(pageNumber(request.input('page')), perPage)

    users.baseUrl('/bo/usuarios')
    if (users.currentPage > users.lastPage)
      return response.redirect().withQs(false).toPath(users.getUrl(users.lastPage))

    return view.render('pages/backoffice/users', { users })
  }

  async videos({ request, response, view }: HttpContext) {
    const videos = await Video.query()
      .select(['id', 'userId', 'title', 'genre', 'fileSize', 'createdAt'])
      .preload('author', (query) => query.select(['id', 'fullName']))
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc')
      .paginate(pageNumber(request.input('page')), perPage)

    videos.baseUrl('/bo/videos')
    if (videos.currentPage > videos.lastPage)
      return response.redirect().withQs(false).toPath(videos.getUrl(videos.lastPage))

    return view.render('pages/backoffice/videos', { videos })
  }
}
