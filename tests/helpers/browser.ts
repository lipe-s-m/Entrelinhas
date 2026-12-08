import env from '#start/env'

// Exercita o HTTP real (cookies, CSRF, multipart, banco e arquivo), sem dependências extras.
export function createBrowserSession() {
  const cookies = new Map<string, string>()
  return async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers)
    headers.set('Accept', 'text/html')
    if (cookies.size)
      headers.set('Cookie', [...cookies].map(([key, value]) => `${key}=${value}`).join('; '))
    const response = await fetch(`http://localhost:${env.get('PORT')}${url}`, {
      ...options,
      headers,
      redirect: 'manual',
    })
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';', 1)[0]
      const separator = pair.indexOf('=')
      cookies.set(pair.slice(0, separator), pair.slice(separator + 1))
    }
    return response
  }
}

export type BrowserSession = ReturnType<typeof createBrowserSession>

export function csrfToken(html: string) {
  const input = html.match(/<input[^>]*name=['"]_csrf['"][^>]*>/)?.[0]
  const value = input?.match(/value=['"]([^'"]+)['"]/)?.[1]
  if (!value) throw new Error('Campo CSRF não encontrado no formulário')
  return value
}

/** Entra pelo formulário de login e devolve a sessão com os cookies. */
export async function loginWith(email: string, password: string) {
  const request = createBrowserSession()
  const page = await request('/login')
  const response = await request('/login', {
    method: 'POST',
    body: new URLSearchParams({ _csrf: csrfToken(await page.text()), email, password }),
  })
  await response.arrayBuffer()
  return { request, response }
}
