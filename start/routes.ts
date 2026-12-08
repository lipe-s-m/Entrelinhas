/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

const StoriesController = () => import('#controllers/stories_controller')
const VideosController = () => import('#controllers/videos_controller')
const BackofficeController = () => import('#controllers/backoffice_controller')

// O BO exige login e permissão administrativa, inclusive ao acessar a URL diretamente.
router
  .group(() => {
    router.get('/bo', ({ response }) => response.redirect('/bo/videos')).as('backoffice.index')
    router.get('/bo/usuarios', [BackofficeController, 'users']).as('backoffice.users')
    router.get('/bo/videos', [BackofficeController, 'videos']).as('backoffice.videos')
  })
  .use([middleware.auth(), middleware.admin()])

// Rotas fixas vêm antes de /videos/:slug. O envio exige uma sessão autenticada.
router
  .group(() => {
    router.get('/videos/enviar', [VideosController, 'create']).as('videos.create')
    router.post('/videos', [VideosController, 'store']).as('videos.store')
    router.get('/meus-videos/:id', [VideosController, 'receipt']).as('videos.receipt')
    router.get('/meus-videos/:id/arquivo', [VideosController, 'file']).as('videos.file')
  })
  .use(middleware.auth())

// Estas rotas devolvem HTML pronto, renderizado no servidor pelo Edge.
router.get('/', [StoriesController, 'index']).as('home')
router.get('/videos', [StoriesController, 'index']).as('stories.index')
router.get('/videos/assistir/:id', [VideosController, 'show']).as('videos.show')
router.get('/videos/assistir/:id/arquivo', [VideosController, 'publicFile']).as('videos.stream')
router.get('/videos/:slug', [StoriesController, 'show']).as('stories.show')

router
  .group(() => {
    router.get('signup', [controllers.NewAccount, 'create'])
    router.post('signup', [controllers.NewAccount, 'store'])

    router.get('login', [controllers.Session, 'create'])
    router.post('login', [controllers.Session, 'store'])
  })
  .use(middleware.guest())

router
  .group(() => {
    router.on('/dashboard').render('pages/dashboard').as('dashboard')
    router.post('logout', [controllers.Session, 'destroy'])
  })
  .use(middleware.auth())
