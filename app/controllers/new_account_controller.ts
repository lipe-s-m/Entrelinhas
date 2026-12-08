import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

/** Cadastro de novas contas. */
export default class NewAccountController {
  /** GET /signup: formulário de cadastro. */
  async create({ view }: HttpContext) {
    return view.render('pages/auth/signup')
  }

  /** POST /signup: cria a conta (a senha vira hash no model) e já entra com ela. */
  async store({ request, response, auth }: HttpContext) {
    const { fullName, email, password } = await request.validateUsing(signupValidator)
    const user = await User.create({ fullName, email, password })

    await auth.use('web').login(user)
    response.redirect().toRoute('profile.show')
  }
}
