import vine, { errors } from '@vinejs/vine'
import env from '#start/env'
import { videoGenres } from '#validators/video'

/**
 * Sugestões de texto pela API da DeepSeek (compatível com a da OpenAI).
 * A IA só preenche formulários: a pessoa revisa tudo antes de salvar, e a resposta
 * é validada (com limites mais curtos que os dos formulários) antes de ser usada.
 */
export class StoryWriterError extends Error {}

export function storyWriterEnabled() {
  return !!env.get('DEEPSEEK_API_KEY')?.release()
}

// Evita cliques repetidos gastando a cota da API: um pedido a cada 5 segundos por pessoa.
const cooldownMs = 5000
const lastRequest = new Map<number, number>()

export function claimAiTurn(userId: number, now = Date.now()) {
  const last = lastRequest.get(userId) ?? 0
  if (now - last < cooldownMs) return false
  lastRequest.set(userId, now)
  return true
}

/** Usado pelos testes: cada teste recomeça com os mesmos ids de usuário. */
export function forgetAiTurns() {
  lastRequest.clear()
}

const text = (min: number, max: number) => vine.string().trim().minLength(min).maxLength(max)

// Limites menores que os do formulário: o rascunho volta pela sessão, guardada num
// cookie de até 4 KB, e textos curtos combinam com vídeos de 20 a 30 segundos.
const choicesShape = {
  choiceOneLabel: text(2, 80),
  choiceOneResult: text(2, 400),
  choiceTwoLabel: text(2, 80),
  choiceTwoResult: text(2, 400),
}

const storyDraftValidator = vine.create({
  title: text(3, 100),
  genre: vine.enum(videoGenres),
  synopsis: text(10, 600),
  ...choicesShape,
})

const choicesDraftValidator = vine.create(choicesShape)

async function parseDraft<T>(validator: { validate(data: unknown): Promise<T> }, data: unknown) {
  try {
    return await validator.validate(data)
  } catch (error) {
    if (error instanceof errors.E_VALIDATION_ERROR)
      throw new StoryWriterError('A IA respondeu fora do formato esperado. Tente de novo.')
    throw error
  }
}

export const parseStoryDraft = (data: unknown) => parseDraft(storyDraftValidator, data)
export const parseChoicesDraft = (data: unknown) => parseDraft(choicesDraftValidator, data)

const styleRules = `Você escreve histórias interativas curtas, em português do Brasil, para jovens.
Os vídeos têm de 20 a 30 segundos. Use frases simples e conteúdo adequado para jovens, sem violência explícita.
As duas escolhas devem levar a caminhos diferentes: cada resultado continua a própria escolha
(o resultado 1 fala do que acontece ao escolher a opção 1, e o 2, da opção 2) e os dois finais nunca se repetem.
Responda somente com um objeto JSON, sem texto fora dele.`

type ChoicesDraft = { choiceOneResult: string; choiceTwoResult: string }

/**
 * Pede o rascunho e confere se os dois caminhos são diferentes. No teste real o modelo
 * às vezes repetiu o mesmo final nas duas escolhas; nesse caso pede mais uma vez.
 */
async function withDistinctEndings<T extends ChoicesDraft>(ask: () => Promise<T>) {
  const first = await ask()
  if (first.choiceOneResult !== first.choiceTwoResult) return first
  const second = await ask()
  if (second.choiceOneResult !== second.choiceTwoResult) return second
  throw new StoryWriterError('A IA repetiu o mesmo final nas duas escolhas. Tente de novo.')
}

/** Envia o pedido e devolve o JSON que a IA escreveu em `message.content`. */
async function complete(task: string, input: string, attempt = 1): Promise<unknown> {
  const key = env.get('DEEPSEEK_API_KEY')?.release()
  if (!key) throw new StoryWriterError('A IA não está configurada neste servidor.')

  const baseUrl = env.get('DEEPSEEK_BASE_URL') ?? 'https://api.deepseek.com'
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({
      model: env.get('DEEPSEEK_MODEL') ?? 'deepseek-flash',
      messages: [
        { role: 'system', content: `${styleRules}\n\n${task}` },
        { role: 'user', content: input },
      ],
      response_format: { type: 'json_object' },
      temperature: 1.2,
      max_tokens: 900,
    }),
    signal: AbortSignal.timeout(30_000),
  }).catch((cause) => {
    throw new StoryWriterError('Não foi possível falar com a IA agora. Tente de novo.', { cause })
  })

  if (!response.ok)
    throw new StoryWriterError(
      response.status === 401
        ? 'A chave da IA foi recusada. Confira o DEEPSEEK_API_KEY no .env.'
        : 'A IA não conseguiu responder agora. Tente de novo em instantes.'
    )

  const body = (await response.json().catch(() => null)) as {
    choices?: { message?: { content?: unknown } }[]
  } | null
  const content = body?.choices?.[0]?.message?.content
  try {
    return JSON.parse(String(content))
  } catch {
    // No modo JSON a API às vezes devolve só espaços; a documentação recomenda repetir.
    if (attempt < 2) return complete(task, input, attempt + 1)
    throw new StoryWriterError('A IA respondeu fora do formato esperado. Tente de novo.')
  }
}

/** Rascunho da cena inicial a partir de uma ideia curta. */
export async function writeStoryDraft(idea: string) {
  const task = `Crie a primeira cena de uma história a partir da ideia da pessoa.
Devolva JSON com as chaves:
- "title": título curto (até 80 caracteres);
- "genre": exatamente um destes gêneros: ${videoGenres.join(', ')};
- "synopsis": sinopse de 2 a 3 frases que termina num momento de decisão (até 400 caracteres);
- "choiceOneLabel" e "choiceTwoLabel": texto curto dos dois botões de escolha (até 60 caracteres cada);
- "choiceOneResult" e "choiceTwoResult": o que acontece em cada caminho, em 1 ou 2 frases (até 300 caracteres cada).
Exemplo de JSON:
{"title": "O portão do parque", "genre": "Mistério", "synopsis": "Davi perde o ônibus no dia da prova. No caminho, um portão que nunca esteve ali se abre sozinho.", "choiceOneLabel": "Entrar pelo portão", "choiceOneResult": "Do outro lado, a escola aparece a poucos passos.", "choiceTwoLabel": "Esperar o próximo ônibus", "choiceTwoResult": "O ônibus chega lotado e Davi entra na sala quando a prova já começou."}`
  return withDistinctEndings(async () => parseStoryDraft(await complete(task, `Ideia: ${idea}`)))
}

export type SceneContext = {
  storyTitle: string
  storySynopsis: string
  sceneTitle: string
  sceneSynopsis: string
  nextScenes: string[]
}

/** Duas escolhas para o fim de uma cena, coerentes com a história e as cenas existentes. */
export async function suggestSceneChoices(context: SceneContext) {
  const task = `Sugira as duas escolhas que aparecem no fim de uma cena.
Devolva JSON com as chaves "choiceOneLabel", "choiceTwoLabel" (texto curto dos botões, até 60 caracteres)
e "choiceOneResult", "choiceTwoResult" (como a história termina por aquele caminho, em 1 ou 2 frases, até 300 caracteres).
Se houver próximas cenas, as escolhas podem combinar com elas.
Exemplo de JSON:
{"choiceOneLabel": "Seguir a trilha", "choiceOneResult": "A trilha termina na porta da escola.", "choiceTwoLabel": "Voltar para a estrada", "choiceTwoResult": "Um ônibus passa e leva você até a entrada."}`
  const input = [
    `História: ${context.storyTitle}`,
    `Sinopse da história: ${context.storySynopsis}`,
    `Cena atual: ${context.sceneTitle}`,
    context.sceneSynopsis && `Descrição da cena: ${context.sceneSynopsis}`,
    context.nextScenes.length && `Próximas cenas disponíveis: ${context.nextScenes.join('; ')}`,
  ]
    .filter(Boolean)
    .join('\n')
  return withDistinctEndings(async () => parseChoicesDraft(await complete(task, input)))
}
