import { randomBytes } from 'node:crypto'
import { DateTime } from 'luxon'
import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

/** Recuperação local: não cria conta nem muda suas permissões. */
export default class ResetPassword extends BaseCommand {
  static commandName = 'user:reset-password'
  static description = 'Gerar uma nova senha para uma conta local já cadastrada'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'E-mail exato da conta cuja senha será redefinida' })
  declare email: string

  async run() {
    const { default: User } = await import('#models/user')
    const { default: hash } = await import('@adonisjs/core/services/hash')
    const user = await User.findBy('email', this.email.trim())
    if (!user) {
      this.logger.error('Conta não encontrada. Nenhuma senha foi alterada.')
      this.exitCode = 1
      return
    }

    const password = randomBytes(12).toString('base64url')
    // Atualizações pela query não executam o hook do model: o hash é feito explicitamente.
    // Desativa o log desta consulta para não imprimir o hash em mensagens SQL.
    await User.query()
      .where('id', user.id)
      .debug(false)
      .update({
        password: await hash.make(password),
        updatedAt: DateTime.utc().toFormat('yyyy-MM-dd HH:mm:ss'),
      })

    const verified = await User.verifyCredentials(user.email, password)
    if (verified.id !== user.id) throw new Error('Não foi possível verificar a nova senha.')
    this.logger.success('Senha redefinida e credenciais verificadas.')
    this.logger.info(`Nova senha: ${password}`)
  }
}
