import { test } from '@japa/runner'
import { pageNumber, perPage } from '#services/pagination'

test.group('Paginação: número da página', () => {
  test('aceita páginas inteiras e positivas vindas da URL', ({ assert }) => {
    assert.equal(pageNumber('1'), 1)
    assert.equal(pageNumber('7'), 7)
    assert.equal(perPage, 10)
  })

  test('volta para a primeira página com valores inválidos: {$self}')
    .with(['0', '-3', '2.5', 'abc', '', '99999999', undefined, null, ['2']])
    .run(({ assert }, value) => {
      assert.equal(pageNumber(value), 1)
    })
})
