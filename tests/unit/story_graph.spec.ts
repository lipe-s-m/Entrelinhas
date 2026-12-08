import { test } from '@japa/runner'
import {
  type StoryGraph,
  linkProblem,
  longestPath,
  planSceneChoices,
  reaches,
  scenePart,
} from '#services/story_graph'

/**
 * História de exemplo: 1 é a cena inicial; 2 e 3 são a parte 2; 4 é o final
 * em que os dois caminhos se reencontram; 5 ainda não está ligada.
 *
 *   1 ─▶ 2 ─▶ 4
 *   └──▶ 3 ──┘        5
 */
const story: StoryGraph = {
  rootId: 1,
  sceneIds: [1, 2, 3, 4, 5],
  links: [
    { from: 1, to: 2 },
    { from: 1, to: 3 },
    { from: 2, to: 4 },
    { from: 3, to: 4 },
  ],
}

test.group('Grafo da história: caminhos e partes', () => {
  test('encontra caminhos, inclusive os que se reencontram', ({ assert }) => {
    assert.isTrue(reaches(story.links, 1, 4))
    assert.isTrue(reaches(story.links, 3, 4))
    assert.isFalse(reaches(story.links, 4, 1))
    assert.isFalse(reaches(story.links, 1, 5))
  })

  test('mede o caminho mais longo em número de cenas', ({ assert }) => {
    assert.equal(longestPath(story.links, 1), 3)
    assert.equal(longestPath(story.links, 4), 1)
  })

  test('calcula a parte de cada cena e deixa de fora as cenas soltas', ({ assert }) => {
    const parts = scenePart(story)
    assert.deepEqual(Object.fromEntries(parts), { 1: 1, 2: 2, 3: 2, 4: 3 })
    assert.isFalse(parts.has(5))
  })

  test('uma cena alcançada por caminhos de alturas diferentes fica na parte mais distante', ({
    assert,
  }) => {
    const parts = scenePart({ rootId: 1, links: [...story.links, { from: 1, to: 4 }] })
    assert.equal(parts.get(4), 3)
  })
})

test.group('Grafo da história: ligações permitidas', () => {
  // Como no controller, as ligações atuais da cena editada saem antes da conferência.
  const without = (from: number) => ({
    ...story,
    links: story.links.filter((link) => link.from !== from),
  })

  test('permite que caminhos diferentes cheguem à mesma cena', ({ assert }) => {
    assert.isNull(linkProblem(without(3), 3, 4))
  })

  test('liga uma cena solta como nova continuação', ({ assert }) => {
    assert.isNull(linkProblem(without(2), 2, 5))
  })

  test('recusa: {$self}')
    .with([
      { title: 'cena de outra história', from: 2, to: 99, problem: 'outside' },
      { title: 'cena levando a ela mesma', from: 2, to: 2, problem: 'self' },
      { title: 'voltar para a cena inicial', from: 4, to: 1, problem: 'opening' },
      { title: 'ciclo entre cenas', from: 4, to: 2, problem: 'cycle' },
      { title: 'quarta parte', from: 4, to: 5, problem: 'tooDeep' },
    ])
    .run(({ assert }, { from, to, problem }) => {
      assert.equal(linkProblem(without(from), from, to), problem)
    })

  test('recusa ligação que aprofundaria uma cena com continuação', ({ assert }) => {
    // 5 → 4 é permitido sozinho, mas depois 2 → 5 faria 1 → 2 → 5 → 4 (quatro partes).
    const graph = { ...without(2), links: [...without(2).links, { from: 5, to: 4 }] }
    assert.equal(linkProblem(graph, 2, 5), 'tooDeep')
  })
})

test.group('Grafo da história: formulário de escolhas', () => {
  const graphFor = (sceneId: number) => ({
    ...story,
    links: story.links.filter((link) => link.from !== sceneId),
  })

  test('sem escolhas, a cena vira um final', ({ assert }) => {
    const plan = planSceneChoices(graphFor(4), 4, [{}, { label: '  ' }])
    assert.deepEqual(plan, { choices: [], errors: [] })
  })

  test('uma escolha leva a cena e a outra termina em texto', ({ assert }) => {
    const plan = planSceneChoices(graphFor(2), 2, [
      { label: ' Correr ', target: '4' },
      { label: 'Desistir', target: 'texto', result: ' Você volta para casa. ' },
    ])
    assert.deepEqual(plan.errors, [])
    assert.deepEqual(plan.choices, [
      { position: 1, label: 'Correr', targetVideoId: 4, result: null },
      { position: 2, label: 'Desistir', targetVideoId: null, result: 'Você volta para casa.' },
    ])
  })

  test('exige as duas escolhas quando uma é preenchida', ({ assert }) => {
    const plan = planSceneChoices(graphFor(2), 2, [{ label: 'Correr', target: '4' }, {}])
    assert.deepEqual(plan.choices, [])
    assert.equal(plan.errors[0].field, 'choiceTwoLabel')
  })

  test('exige destino e, para final em texto, o texto do final', ({ assert }) => {
    const plan = planSceneChoices(graphFor(2), 2, [
      { label: 'Correr' },
      { label: 'Desistir', target: 'texto' },
    ])
    assert.deepEqual(
      plan.errors.map((error) => error.field),
      ['choiceOneTarget', 'choiceTwoResult']
    )
  })

  test('explica o problema do grafo no campo do destino', ({ assert }) => {
    const plan = planSceneChoices(graphFor(4), 4, [
      { label: 'Voltar', target: '2' },
      { label: 'Recomeçar', target: '1' },
    ])
    assert.deepEqual(
      plan.errors.map((error) => [error.field, error.rule]),
      [
        ['choiceOneTarget', 'cycle'],
        ['choiceTwoTarget', 'opening'],
      ]
    )
  })

  test('recusa as duas escolhas levando à mesma cena', ({ assert }) => {
    const plan = planSceneChoices(graphFor(1), 1, [
      { label: 'Floresta', target: '2' },
      { label: 'Também floresta', target: '2' },
    ])
    assert.equal(plan.errors[0].rule, 'distinct')
  })
})
