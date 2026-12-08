import type { HttpContext } from '@adonisjs/core/http'
import hash from '@adonisjs/core/services/hash'
import { errors } from '@vinejs/vine'
import Video from '#models/video'
import { updateProfileValidator } from '#validators/user'
import { pageNumber, perPage } from '#services/pagination'

export default class ProfileController {
  /** GET /perfil: dados da conta e os vídeos enviados por ela. */
  async show({ auth, request, response, view }: HttpContext) {
    const user = auth.getUserOrFail()
    const videos = await Video.query()
      .where('userId', user.id)
      .whereNull('rootVideoId')
      .select(['id', 'userId', 'rootVideoId', 'title', 'genre', 'fileSize', 'createdAt'])
      .withCount('scenes')
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc')
      .paginate(pageNumber(request.input('page')), perPage)

    videos.baseUrl('/perfil')
    if (videos.currentPage > videos.lastPage)
      return response.redirect().withQs(false).toPath(videos.getUrl(videos.lastPage))

    return view.render('pages/profile/show', { user, videos })
  }

  /** GET /perfil/editar: formulário preenchido com os dados atuais. */
  async edit({ auth, view }: HttpContext) {
    return view.render('pages/profile/edit', { user: auth.getUserOrFail() })
  }

  /** PUT /perfil: valida, confere a senha atual quando há troca e salva pelo ORM. */
  async update({ auth, request, response, session }: HttpContext) {
    const user = auth.getUserOrFail()
    try {
      const { fullName, email, currentPassword, newPassword } = await request.validateUsing(
        updateProfileValidator,
        { meta: { userId: user.id } }
      )

      if (newPassword) {
        if (!currentPassword || !(await hash.verify(user.password, currentPassword))) {
          throw new errors.E_VALIDATION_ERROR([
            {
              field: 'currentPassword',
              message: 'A senha atual não confere.',
              rule: 'currentPassword',
            },
          ])
        }
        // O hook do withAuthFinder gera o hash antes de salvar.
        user.password = newPassword
      }

      user.merge({ fullName, email })
      await user.save()
    } catch (error) {
      if (!(error instanceof errors.E_VALIDATION_ERROR)) throw error
      // O tratamento padrão guardaria todos os campos na sessão; as senhas ficam de fora.
      session.flashValidationErrors(error, false)
      session.flashOnly(['fullName', 'email'])
      return response.redirect().withQs(false).back()
    }

    session.flash('success', 'Perfil atualizado com sucesso!')
    return response.redirect().withQs(false).toRoute('profile.show')
  }
}
