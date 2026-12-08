/*
| Middlewares da aplicação: os globais e os nomeados (auth, guest e admin)
| que as rotas usam em start/routes.ts.
*/

import router from '@adonisjs/core/services/router'
import server from '@adonisjs/core/services/server'

/** Converte exceções em respostas, incluindo as páginas de erro do site. */
server.errorHandler(() => import('#exceptions/handler'))

/** Rodam em toda requisição, mesmo sem rota: arquivos estáticos e Vite. */
server.use([
  () => import('#middleware/container_bindings_middleware'),
  () => import('@adonisjs/static/static_middleware'),
  () => import('@adonisjs/vite/vite_middleware'),
])

/** Rodam nas requisições com rota: corpo, sessão, proteção CSRF e autenticação. */
router.use([
  () => import('@adonisjs/core/bodyparser_middleware'),
  () => import('@adonisjs/session/session_middleware'),
  () => import('@adonisjs/shield/shield_middleware'),
  () => import('@adonisjs/auth/initialize_auth_middleware'),
  () => import('#middleware/silent_auth_middleware'),
])

/** Aplicados rota a rota em start/routes.ts. */
export const middleware = router.named({
  guest: () => import('#middleware/guest_middleware'),
  auth: () => import('#middleware/auth_middleware'),
  admin: () => import('#middleware/admin_middleware'),
})
