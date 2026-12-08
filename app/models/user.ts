import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'

/**
 * Conta de usuário. O mixin withAuthFinder gera o hash da senha ao salvar e
 * oferece User.verifyCredentials para o login.
 */
export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  /** Iniciais do avatar: primeira letra do nome e do sobrenome, ou do e-mail. */
  get initials() {
    const [first, last] = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    if (first && last) {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    }
    return `${first.slice(0, 2)}`.toUpperCase()
  }
}
