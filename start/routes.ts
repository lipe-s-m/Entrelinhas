/*
| Rotas: cada URL aponta para a ação de um controller, com os middlewares
| de login (auth), visitante (guest) e administração (admin).
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

const StoriesController = () => import('#controllers/stories_controller')
const VideosController = () => import('#controllers/videos_controller')
const BackofficeController = () => import('#controllers/backoffice_controller')
const ProfileController = () => import('#controllers/profile_controller')
const StoryController = () => import('#controllers/story_controller')
const StoryWriterController = () => import('#controllers/story_writer_controller')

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
    // O controller confere se quem remove é o autor ou um administrador.
    router.delete('/videos/:id', [VideosController, 'destroy']).as('videos.destroy')
    // Editor da história ramificada: cenas e escolhas ligando uma cena à outra.
    router.get('/meus-videos/:id/historia', [StoryController, 'edit']).as('story.edit')
    router.post('/meus-videos/:id/cenas', [StoryController, 'storeScene']).as('story.scenes.store')
    router
      .get('/meus-videos/:id/cenas/:sceneId/editar', [StoryController, 'editScene'])
      .as('story.scenes.edit')
    router
      .put('/meus-videos/:id/cenas/:sceneId', [StoryController, 'updateScene'])
      .as('story.scenes.update')
    router
      .get('/meus-videos/:id/cenas/:sceneId/escolhas', [StoryController, 'editChoices'])
      .as('story.choices.edit')
    router
      .put('/meus-videos/:id/cenas/:sceneId/escolhas', [StoryController, 'updateChoices'])
      .as('story.choices.update')
    // Sugestões de texto pela IA (DeepSeek); a pessoa revisa antes de salvar.
    router.post('/videos/rascunho-ia', [StoryWriterController, 'draftStory']).as('ai.story')
    router
      .post('/meus-videos/:id/cenas/:sceneId/escolhas/ia', [
        StoryWriterController,
        'suggestChoices',
      ])
      .as('ai.choices')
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
    router.get('/perfil', [ProfileController, 'show']).as('profile.show')
    router.get('/perfil/editar', [ProfileController, 'edit']).as('profile.edit')
    router.put('/perfil', [ProfileController, 'update']).as('profile.update')
    router.post('logout', [controllers.Session, 'destroy'])
  })
  .use(middleware.auth())
