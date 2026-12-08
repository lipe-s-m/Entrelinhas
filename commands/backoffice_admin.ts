import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/** A permissão administrativa só é alterada no terminal, nunca no cadastro público. */
export default class BackofficeAdmin extends BaseCommand {
  static commandName = 'bo:admin'
  static description = 'Conceder ou revogar acesso ao BO de uma conta já cadastrada'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'E-mail exato de uma conta já cadastrada' })
  declare email: string

  @flags.boolean({ description: 'Revogar o acesso administrativo', default: false })
  declare revoke: boolean

  async run() {
    const { default: User } = await import('#models/user')
    const user = await User.findBy('email', this.email.trim())
    if (!user) {
      this.logger.error(
        'Conta não encontrada. Cadastre a conta no site antes de usar este comando.'
      )
      this.exitCode = 1
      return
    }

    user.isAdmin = !this.revoke
    await user.save()
    this.logger.success(this.revoke ? 'Acesso ao BO revogado.' : 'Acesso ao BO concedido.')
  }
}
