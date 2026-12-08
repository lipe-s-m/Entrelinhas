import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { UserFactory } from '#database/factories/user_factory'
import { VideoFactory } from '#database/factories/video_factory'
import { fakeDeepSeek } from '#tests/helpers/fake_deepseek'
import { forgetAiTurns } from '#services/story_writer'
import {
  type BrowserSession,
  createBrowserSession,
  csrfToken,
  loginWith,
} from '#tests/helpers/browser'

const password = 'SenhaTeste123!'
const api = fakeDeepSeek()

const draft = {
  title: 'O atalho do ônibus',
  genre: 'Mistério',
  synopsis: 'Davi perde o ônibus no dia da prova e encontra um portão aberto no parque.',
  choiceOneLabel: 'Entrar no parque',
  choiceOneResult: 'O portão se fecha atrás dele. <script>alert(1)</script>',
  choiceTwoLabel: 'Esperar o próximo',
  choiceTwoResult: 'O ônibus atrasa e a prova começa sem ele.',
}

async function login() {
  const user = await UserFactory.merge({ password }).create()
  const { request } = await loginWith(user.email, password)
  return { user, request }
}

async function askForDraft(request: BrowserSession, idea: string) {
  const page = await (await request('/videos/enviar')).text()
  const response = await request('/videos/rascunho-ia', {
    method: 'POST',
    body: new URLSearchParams({ _csrf: csrfToken(page), idea }),
    headers: { Referer: '/videos/enviar' },
  })
  await response.arrayBuffer()
  return response
}

test.group('IA: rascunho da história', (group) => {
  group.setup(async () => {
    await api.start()
    return () => api.close()
  })
  group.setup(() => testUtils.db().migrate())
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    api.requests.length = 0
    forgetAiTurns()
  })

  test('preenche o formulário de envio com o rascunho, escapando os textos', async ({ assert }) => {
    api.respondWith(draft)
    const { request } = await login()
    const response = await askForDraft(request, 'um estudante perde o ônibus no dia da prova')
    assert.equal(response.headers.get('location'), '/videos/enviar')

    const html = await (await request('/videos/enviar')).text()
    assert.include(html, 'Rascunho criado pela IA')
    assert.include(html, 'value="O atalho do ônibus"')
    assert.match(html, /<option value="Mistério"\s+selected/)
    assert.include(html, draft.synopsis)
    assert.include(html, 'value="Entrar no parque"')
    assert.include(html, 'O portão se fecha atrás dele. &lt;script&gt;')
    assert.notInclude(html, '<script>alert(1)</script>')

    const [sent] = api.requests
    assert.equal(sent.authorization, 'Bearer chave-de-teste')
    assert.equal(sent.body.response_format.type, 'json_object')
    assert.include(sent.body.messages[1].content, 'perde o ônibus')
  })

  test('mostra um aviso e mantém a ideia quando a IA falha', async ({ assert }) => {
    api.respondWith({ error: 'indisponível' }, 503)
    const { request } = await login()
    await askForDraft(request, 'uma ideia que vai falhar na API')

    const html = await (await request('/videos/enviar')).text()
    assert.include(html, 'A IA não conseguiu responder agora.')
    assert.include(html, 'value="uma ideia que vai falhar na API"')
    assert.notInclude(html, 'Rascunho criado pela IA')
  })

  test('repete uma vez e recusa uma resposta fora do formato', async ({ assert }) => {
    api.respondWith('isto não é JSON')
    const { request } = await login()
    await askForDraft(request, 'uma ideia com resposta quebrada')
    assert.include(
      await (await request('/videos/enviar')).text(),
      'A IA respondeu fora do formato esperado.'
    )
    // A documentação da DeepSeek recomenda repetir uma vez quando o JSON vem vazio ou inválido.
    assert.lengthOf(api.requests, 2)
  })

  test('pede de novo quando a IA repete o mesmo final nas duas escolhas', async ({ assert }) => {
    api.respondWith({ ...draft, choiceTwoResult: draft.choiceOneResult })
    const { request } = await login()
    await askForDraft(request, 'uma ideia com finais repetidos')
    assert.lengthOf(api.requests, 2)
    assert.include(
      await (await request('/videos/enviar')).text(),
      'A IA repetiu o mesmo final nas duas escolhas.'
    )
  })

  test('limita pedidos repetidos e exige uma ideia', async ({ assert }) => {
    api.respondWith(draft)
    const { request } = await login()
    await askForDraft(request, 'primeiro pedido de rascunho')
    await askForDraft(request, 'segundo pedido logo em seguida')
    assert.include(await (await request('/videos/enviar')).text(), 'Aguarde alguns segundos')
    assert.lengthOf(api.requests, 1)

    await askForDraft(request, 'curta')
    assert.include(await (await request('/videos/enviar')).text(), 'Use pelo menos 10 caracteres')
  })

  test('visitante não usa a IA', async ({ assert }) => {
    const request = createBrowserSession()
    const token = csrfToken(await (await request('/login')).text())
    const response = await request('/videos/rascunho-ia', {
      method: 'POST',
      body: new URLSearchParams({ _csrf: token, idea: 'uma ideia sem login nenhum' }),
    })
    assert.equal(response.status, 302)
    assert.match(response.headers.get('location')!, /^\/login/)
    await response.arrayBuffer()
    assert.lengthOf(api.requests, 0)
  })

  test('sugere as escolhas de uma cena com o contexto da história', async ({ assert }) => {
    const { choiceOneLabel, choiceOneResult, choiceTwoLabel, choiceTwoResult } = draft
    api.respondWith({ choiceOneLabel, choiceOneResult, choiceTwoLabel, choiceTwoResult })
    const { user, request } = await login()
    const opening = await VideoFactory.merge({
      userId: user.id,
      title: 'A caminho da Rural',
    }).create()
    const scene = await VideoFactory.merge({
      userId: user.id,
      title: 'Pela floresta',
      rootVideoId: opening.id,
    }).create()
    await VideoFactory.merge({
      userId: user.id,
      title: 'Chegada',
      rootVideoId: opening.id,
    }).create()

    const page = `/meus-videos/${opening.id}/cenas/${scene.id}/escolhas`
    const form = await (await request(page)).text()
    assert.include(form, 'Sugerir escolhas com IA')
    const response = await request(`${page}/ia`, {
      method: 'POST',
      body: new URLSearchParams({ _csrf: csrfToken(form) }),
    })
    assert.equal(response.headers.get('location'), page)
    await response.arrayBuffer()

    const html = await (await request(page)).text()
    assert.include(html, 'Escolhas sugeridas pela IA')
    assert.include(html, 'value="Entrar no parque"')
    assert.match(html, /<option value="texto"\s+selected/)
    const prompt = api.requests[0].body.messages[1].content
    assert.include(prompt, 'A caminho da Rural')
    assert.include(prompt, 'Cena atual: Pela floresta')
    assert.include(prompt, 'Chegada')

    const stranger = await login()
    const blocked = await stranger.request(`${page}/ia`, {
      method: 'POST',
      body: new URLSearchParams({
        _csrf: csrfToken(await (await stranger.request('/perfil')).text()),
      }),
    })
    assert.equal(blocked.status, 404)
    await blocked.arrayBuffer()
    assert.lengthOf(api.requests, 1)
  })
})
