import { createServer } from 'node:http'
import env from '#start/env'

/**
 * Servidor local que imita a API da DeepSeek nos testes: nenhum teste gasta crédito
 * nem depende da internet. O endereço vem de DEEPSEEK_BASE_URL, no .env.test.
 */
export function fakeDeepSeek() {
  const requests: { authorization?: string; body: any }[] = []
  let reply = { status: 200, body: {} as unknown }

  const server = createServer((request, response) => {
    let raw = ''
    request.on('data', (chunk) => (raw += chunk))
    request.on('end', () => {
      requests.push({ authorization: request.headers.authorization, body: JSON.parse(raw) })
      response.writeHead(reply.status, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(reply.body))
    })
  })

  return {
    requests,
    /** Próxima resposta: o conteúdo que a IA "escreveu" (objeto vira JSON). */
    respondWith(content: unknown, status = 200) {
      const text = typeof content === 'string' ? content : JSON.stringify(content)
      reply = { status, body: { choices: [{ message: { role: 'assistant', content: text } }] } }
    },
    start: () =>
      new Promise<void>((resolve) =>
        server.listen(Number(new URL(env.get('DEEPSEEK_BASE_URL')!).port), resolve)
      ),
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}
