import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/** Executado depois de auth: esconder o link não substitui a autorização da rota. */
export default class AdminMiddleware {
  async handle({ auth, response, view }: HttpContext, next: NextFn) {
    response.header('Cache-Control', 'private, no-store')
    if (!auth.user?.isAdmin) {
      return response.status(403).send(
        await view.render('pages/errors/forbidden', {
          title: 'Acesso restrito',
          message: 'Esta área é exclusiva para administradores.',
        })
      )
    }

    return next()
  }
}
