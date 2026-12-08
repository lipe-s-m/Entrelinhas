import app from '@adonisjs/core/services/app'
import { ExceptionHandler } from '@adonisjs/core/http'
import type { StatusPageRange, StatusPageRenderer } from '@adonisjs/core/types/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  /** Fora de produção, erros sem página própria mostram detalhes para depuração. */
  protected debug = !app.inProduction

  /**
   * Páginas de erro com o visual do site. O 404 aparece sempre; o 500 aparece em
   * produção e nos testes. Em desenvolvimento, um 500 mostra a tela de debug do
   * Adonis, com o erro e o stack trace, para facilitar a correção.
   */
  protected renderStatusPages = true

  protected statusPages: Record<StatusPageRange, StatusPageRenderer> = {
    '404': (error, { view }) => view.render('pages/errors/not_found', { error }),
    ...(app.inDev
      ? {}
      : {
          '500..599': (error, { view }) => view.render('pages/errors/server_error', { error }),
        }),
  }
}
