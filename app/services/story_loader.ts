import type User from '#models/user'
import Video from '#models/video'

/**
 * A história de um autor: a cena inicial, todas as cenas e o grafo das ligações.
 * Devolve null se o id não for a cena inicial de uma história dessa pessoa.
 */
export async function loadAuthorStory(user: User, id: unknown) {
  const opening = await Video.query()
    .where('id', Number(id) || 0)
    .where('userId', user.id)
    .whereNull('rootVideoId')
    .first()
  if (!opening) return null

  const scenes = await Video.query()
    .where('id', opening.id)
    .orWhere('rootVideoId', opening.id)
    .preload('choices', (query) => query.orderBy('position'))
    .orderBy('id')
  const links = scenes.flatMap((scene) =>
    scene.choices
      .filter((choice) => choice.targetVideoId !== null)
      .map((choice) => ({ from: scene.id, to: choice.targetVideoId! }))
  )
  return {
    opening,
    scenes,
    graph: { rootId: opening.id, sceneIds: scenes.map((scene) => scene.id), links },
  }
}
