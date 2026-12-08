import { test } from '@japa/runner'
import {
  StoryWriterError,
  claimAiTurn,
  parseChoicesDraft,
  parseStoryDraft,
} from '#services/story_writer'

const draft = {
  title: 'O atalho do ônibus',
  genre: 'Aventura',
  synopsis: 'Davi perde o ônibus no dia da prova e encontra um atalho pelo parque.',
  choiceOneLabel: 'Cortar pelo parque',
  choiceOneResult: 'Ele chega suado, mas a tempo.',
  choiceTwoLabel: 'Esperar o próximo',
  choiceTwoResult: 'O ônibus atrasa e a prova começa sem ele.',
}

test.group('IA: validação das respostas', () => {
  test('aceita um rascunho completo e remove espaços extras', async ({ assert }) => {
    const parsed = await parseStoryDraft({ ...draft, title: `  ${draft.title}  ` })
    assert.equal(parsed.title, 'O atalho do ônibus')
    assert.equal(parsed.genre, 'Aventura')
  })

  test('recusa: {$self}')
    .with([
      { title: 'gênero fora da lista', data: { ...draft, genre: 'Terror' } },
      { title: 'campo faltando', data: { ...draft, choiceTwoLabel: undefined } },
      { title: 'sinopse longa demais', data: { ...draft, synopsis: 'a'.repeat(601) } },
      { title: 'resposta que não é objeto', data: 'texto solto' },
    ])
    .run(async ({ assert }, { data }) => {
      await assert.rejects(() => parseStoryDraft(data), StoryWriterError)
    })

  test('as escolhas sugeridas para uma cena seguem os mesmos limites', async ({ assert }) => {
    const { choiceOneLabel, choiceOneResult, choiceTwoLabel, choiceTwoResult } = draft
    const parsed = await parseChoicesDraft({
      choiceOneLabel,
      choiceOneResult,
      choiceTwoLabel,
      choiceTwoResult,
    })
    assert.equal(parsed.choiceTwoLabel, 'Esperar o próximo')
    await assert.rejects(
      () =>
        parseChoicesDraft({
          choiceOneLabel: 'x'.repeat(81),
          choiceOneResult,
          choiceTwoLabel,
          choiceTwoResult,
        }),
      StoryWriterError
    )
  })
})

test.group('IA: intervalo entre pedidos', () => {
  test('permite um pedido a cada 5 segundos por pessoa', ({ assert }) => {
    const user = 900001
    assert.isTrue(claimAiTurn(user, 10_000))
    assert.isFalse(claimAiTurn(user, 14_999))
    assert.isTrue(claimAiTurn(900002, 14_999))
    assert.isTrue(claimAiTurn(user, 15_000))
  })
})
