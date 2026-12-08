import { test } from '@japa/runner'
import { errors } from '@vinejs/vine'
import { uploadVideoValidator } from '#validators/video'

/** Valida os campos de texto e devolve as mensagens; o arquivo é testado na suíte funcional. */
async function errorsFor(data: Record<string, unknown>) {
  try {
    await uploadVideoValidator.validate({
      title: 'Uma aventura',
      synopsis: 'Uma personagem encontra uma porta no meio da floresta.',
      genre: 'Fantasia',
      ...data,
    })
    return {}
  } catch (error) {
    if (!(error instanceof errors.E_VALIDATION_ERROR)) throw error
    const messages: Record<string, string> = {}
    for (const { field, message } of error.messages) messages[field] = message
    return messages
  }
}

test.group('Validação do envio de vídeo', () => {
  test('sem escolhas, só o arquivo fica pendente', async ({ assert }) => {
    const messages = await errorsFor({})
    assert.properties(messages, ['video'])
    assert.notProperty(messages, 'choiceOneLabel')
  })

  test('começar uma escolha exige os outros três campos', async ({ assert }) => {
    const messages = await errorsFor({ choiceOneLabel: 'Seguir pela floresta' })
    assert.notProperty(messages, 'choiceOneLabel')
    for (const field of ['choiceOneResult', 'choiceTwoLabel', 'choiceTwoResult']) {
      assert.match(messages[field], /^Para adicionar escolhas, preencha também/)
    }
  })

  test('campos só com espaços contam como vazios', async ({ assert }) => {
    const messages = await errorsFor({ choiceOneLabel: '   ', choiceTwoResult: '  ' })
    assert.notProperty(messages, 'choiceOneLabel')
    assert.notProperty(messages, 'choiceTwoResult')
  })

  test('rejeita gênero fora da lista e textos curtos demais', async ({ assert }) => {
    const messages = await errorsFor({ title: 'ab', genre: 'Terror' })
    assert.equal(messages.title, 'Use pelo menos 3 caracteres em título.')
    assert.equal(messages.genre, 'Selecione um dos gêneros disponíveis.')
  })

  test('respeita o limite de 120 caracteres no texto da escolha', async ({ assert }) => {
    const messages = await errorsFor({
      choiceOneLabel: 'a'.repeat(121),
      choiceOneResult: 'Resultado',
      choiceTwoLabel: 'Outra',
      choiceTwoResult: 'Outro resultado',
    })
    assert.equal(messages.choiceOneLabel, 'Use no máximo 120 caracteres em o texto da escolha 1.')
  })
})
