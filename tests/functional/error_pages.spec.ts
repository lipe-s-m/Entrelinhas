import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import HttpExceptionHandler from '#exceptions/handler'
import { UserFactory } from '#database/factories/user_factory'
import { createBrowserSession, loginWith } from '#tests/helpers/browser'

test.group('Páginas de erro', (group) => {
  group.setup(() => testUtils.db().migrate())
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())

  test('404 com o visual do site: {$self}')
    .with(['/pagina-que-nao-existe', '/videos/assistir/999999', '/videos/assistir/999999/arquivo'])
    .run(async ({ assert }, url) => {
      const response = await createBrowserSession()(url)
      assert.equal(response.status, 404)
      const html = await response.text()
      assert.include(html, 'Essa história ainda não foi escrita.')
      assert.include(html, 'Explorar histórias')
      assert.include(html, 'entrelinhas')
      assert.notInclude(html, 'AdonisJS')
    })

  test('500 mostra a página amigável sem detalhes do erro', async ({ assert }) => {
    const ctx = await testUtils.createHttpContext()
    await new HttpExceptionHandler().handle(new Error('detalhe interno do banco'), ctx)

    assert.equal(ctx.response.getStatus(), 500)
    const html = String(ctx.response.getBody())
    assert.include(html, 'Uma tempestade atravessou o nosso caminho.')
    assert.notInclude(html, 'detalhe interno do banco')
  })

  test('403 usa a mesma página com a mensagem de cada caso', async ({ assert }) => {
    const password = 'SenhaTeste123!'
    const user = await UserFactory.merge({ password }).create()
    const { request } = await loginWith(user.email, password)

    const response = await request('/bo/videos')
    assert.equal(response.status, 403)
    const html = await response.text()
    assert.include(html, 'Acesso restrito')
    assert.include(html, 'Esta área é exclusiva para administradores.')
    assert.include(html, '403')
  })

  test('quem já está logado e abre o login vai para o perfil', async ({ assert }) => {
    const password = 'SenhaTeste123!'
    const user = await UserFactory.merge({ password }).create()
    const { request } = await loginWith(user.email, password)

    const response = await request('/login')
    assert.equal(response.status, 302)
    assert.equal(response.headers.get('location'), '/perfil')
    await response.arrayBuffer()
  })
})
