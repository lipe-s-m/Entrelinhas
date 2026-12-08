import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Confere em toda requisição se há alguém logado, sem bloquear visitantes.
 * É o que permite ao layout mostrar "Meu perfil" ou "Entrar".
 */
export default class SilentAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await ctx.auth.check()

    return next()
  }
}
