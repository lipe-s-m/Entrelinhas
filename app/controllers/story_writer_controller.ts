import type { HttpContext } from '@adonisjs/core/http'
import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import { loadAuthorStory } from '#services/story_loader'
import {
  StoryWriterError,
  claimAiTurn,
  suggestSceneChoices,
  writeStoryDraft,
} from '#services/story_writer'

const ideaValidator = vine.create({
  idea: vine.string().trim().minLength(10).maxLength(300),
})
ideaValidator.messagesProvider = new SimpleMessagesProvider(
  {
    required: 'Descreva a ideia da história.',
    minLength: 'Use pelo menos {{ min }} caracteres na ideia.',
    maxLength: 'Use no máximo {{ max }} caracteres na ideia.',
  },
  { idea: 'ideia' }
)

/**
 * Sugestões de texto pela IA. O resultado volta ao formulário como os valores
 * antigos (old input) de um envio com erro: funciona sem JavaScript, e a pessoa
 * revisa tudo antes de salvar.
 */
export default class StoryWriterController {
  /** POST /videos/rascunho-ia: preenche o formulário de envio a partir de uma ideia. */
  async draftStory({ auth, request, response, session }: HttpContext) {
    const { idea } = await request.validateUsing(ideaValidator)
    try {
      if (!claimAiTurn(auth.getUserOrFail().id))
        throw new StoryWriterError('Aguarde alguns segundos antes de pedir outra sugestão.')
      const draft = await writeStoryDraft(idea)
      session.flash({ ...draft, idea })
      session.flash('success', 'Rascunho criado pela IA. Revise os textos e selecione o vídeo.')
    } catch (error) {
      if (!(error instanceof StoryWriterError)) throw error
      session.flash({ idea })
      session.flash('error', error.message)
    }
    return response.redirect().withQs(false).toRoute('videos.create')
  }

  /** POST /meus-videos/:id/cenas/:sceneId/escolhas/ia: sugere as duas escolhas da cena. */
  async suggestChoices({ auth, params, response, session, view }: HttpContext) {
    const user = auth.getUserOrFail()
    const story = await loadAuthorStory(user, params.id)
    const scene = story?.scenes.find((item) => item.id === Number(params.sceneId))
    if (!story || !scene) {
      response.status(404)
      return view.render('pages/errors/not_found')
    }

    try {
      if (!claimAiTurn(user.id))
        throw new StoryWriterError('Aguarde alguns segundos antes de pedir outra sugestão.')
      const draft = await suggestSceneChoices({
        storyTitle: story.opening.title,
        storySynopsis: story.opening.synopsis,
        sceneTitle: scene.title,
        sceneSynopsis: scene.synopsis,
        nextScenes: story.scenes
          .filter((item) => item.id !== scene.id && item.id !== story.opening.id)
          .map((item) => item.title),
      })
      // As sugestões chegam como finais em texto; o autor pode trocar o destino por uma cena.
      session.flash({ ...draft, choiceOneTarget: 'texto', choiceTwoTarget: 'texto' })
      session.flash(
        'success',
        'Escolhas sugeridas pela IA. Revise e escolha os destinos antes de salvar.'
      )
    } catch (error) {
      if (!(error instanceof StoryWriterError)) throw error
      session.flash('error', error.message)
    }
    return response
      .redirect()
      .withQs(false)
      .toRoute('story.choices.edit', { id: story.opening.id, sceneId: scene.id })
  }
}
