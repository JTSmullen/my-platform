const allowed = new Map([
  ['/lab-api/autoauth/csrf', 'GET'],
  ['/lab-api/health', 'GET'],
  ['/lab-api/limit', 'POST'],
  ['/lab-api/auth/sign-in', 'POST'],
  ['/lab-api/auth/protected', 'GET'],
  ['/lab-api/auth/refresh', 'POST'],
  ['/lab-api/auth/sign-out', 'POST'],
])

function error(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/lab-api' && !url.pathname.startsWith('/lab-api/')) return env.ASSETS.fetch(request)
    if (!allowed.has(url.pathname)) return error(404)
    if (request.method !== allowed.get(url.pathname)) return error(405)
    if (request.headers.get('sec-fetch-site') === 'cross-site') return error(403)
    const origin = request.headers.get('origin')
    if (origin && origin !== url.origin) return error(403)
    if (!env.LAB_ORIGIN || !env.LAB_ORIGIN_GUARD) return error(503)

    const client = request.headers.get('cf-connecting-ip')
    if (!client) return error(503)

    try {
      const upstream = new URL(url.pathname, env.LAB_ORIGIN)
      if (upstream.protocol !== 'https:') return error(503)
      const headers = new Headers({
        'X-Portfolio-Origin': env.LAB_ORIGIN_GUARD,
        'X-Portfolio-Client': client,
      })
      // Do not forward client-controlled proxy, authorization, or origin headers.
      const cookies = (request.headers.get('cookie') ?? '').split(';')
        .map((part) => part.trim())
        .filter((part) => /^(PORTFOLIO_LAB_ACCESS|PORTFOLIO_LAB_REFRESH|XSRF-TOKEN)=/.test(part))
      if (cookies.length) headers.set('cookie', cookies.join('; '))
      const csrf = request.headers.get('x-xsrf-token')
      if (csrf) headers.set('x-xsrf-token', csrf)
      const reply = await fetch(upstream, { method: request.method, headers, redirect: 'manual', signal: AbortSignal.timeout(4000) })
      if (reply.status >= 300 && reply.status < 400) return error(503)
      return reply
    } catch {
      return error(503)
    }
  },
}
