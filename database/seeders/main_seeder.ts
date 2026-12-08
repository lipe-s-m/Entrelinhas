import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { UserFactory } from '#database/factories/user_factory'
import { VideoFactory } from '#database/factories/video_factory'
import { VideoChoiceFactory } from '#database/factories/video_choice_factory'

/**
 * Popula o banco local para demonstrar catálogo, busca, perfil e paginação do BO,
 * além de uma história ramificada em que dois caminhos se reencontram no final.
 * As contas geradas têm senhas aleatórias: use sua própria conta para entrar.
 */
export default class MainSeeder extends BaseSeeder {
  static environment = ['development', 'testing']

  async run() {
    const authors = await UserFactory.createMany(6)
    for (const [index, author] of authors.entries()) {
      // Vídeos com dois finais em texto e um vídeo sem escolhas, como nos envios simples.
      for (let count = 0; count < (index % 3) + 1; count++) {
        await VideoFactory.merge({ userId: author.id })
          .with('choices', 2, (choice) => choice.merge([{ position: 1 }, { position: 2 }]))
          .create()
      }
      await VideoFactory.merge({ userId: author.id }).create()
    }

    await this.branchedStory(authors[0].id)
  }

  /**
   * Parte 1: "A caminho da Rural" → Floresta ou Estrada (parte 2) → as duas
   * levam ao mesmo final, "Chegada à Rural" (parte 3).
   */
  private async branchedStory(userId: number) {
    const scene = (title: string, synopsis: string, rootVideoId: number | null = null) =>
      VideoFactory.merge({ userId, title, synopsis, genre: 'Aventura', rootVideoId }).create()
    const link = (videoId: number, position: number, label: string, targetVideoId: number) =>
      VideoChoiceFactory.merge({ videoId, position, label, targetVideoId, result: null }).create()

    const opening = await scene(
      'A caminho da Rural',
      'Um estudante está atrasado para a aula e encontra dois caminhos. Qual você escolhe?'
    )
    const forest = await scene('Pela floresta', 'Um atalho entre as árvores.', opening.id)
    const road = await scene('Pela estrada', 'O ponto de ônibus está logo ali.', opening.id)
    const ending = await scene('Chegada à Rural', 'Os dois caminhos terminam aqui.', opening.id)

    await link(opening.id, 1, 'Cortar pela floresta', forest.id)
    await link(opening.id, 2, 'Seguir pela estrada', road.id)
    await link(forest.id, 1, 'Correr pela trilha', ending.id)
    await VideoChoiceFactory.merge({
      videoId: forest.id,
      position: 2,
      label: 'Parar para descansar',
      result: 'Você cochila embaixo de uma árvore e perde a aula. Fim.',
    }).create()
    await link(road.id, 1, 'Pegar o ônibus', ending.id)
    await VideoChoiceFactory.merge({
      videoId: road.id,
      position: 2,
      label: 'Voltar para casa',
      result: 'Você desiste da aula e volta para casa. Fim.',
    }).create()
  }
}
