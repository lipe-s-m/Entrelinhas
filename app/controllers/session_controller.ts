import User from '#models/user'
import { loginValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

/** Entrar e sair da conta, com sessão do Adonis. */
export default class SessionController {
  /** GET /login: formulário de entrada. */
  async create({ view }: HttpContext) {
    return view.render('pages/auth/login')
  }

  /** POST /login: confere e-mail e senha (hash) e abre a sessão. */
  async store({ request, auth, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)
    const user = await User.verifyCredentials(email, password)

    await auth.use('web').login(user)
    response.redirect().toRoute('profile.show')
  }

  /** POST /logout: encerra a sessão. */
  async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    response.redirect().toRoute('session.create')
  }
}
