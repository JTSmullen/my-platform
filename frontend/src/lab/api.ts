export type Method = 'GET' | 'POST'
export type LabResult = { status: number; detail: string; retry: number | null }

async function fetchLab(path: string, method: Method, headers?: HeadersInit) {
  return fetch('/lab-api' + path, { method, headers, credentials: 'same-origin', cache: 'no-store', redirect: 'error' })
}

async function describe(response: Response): Promise<LabResult> {
  const body: unknown = await response.json().catch(() => null)
  const message = body && typeof body === 'object' && 'message' in body && typeof body.message === 'string'
    ? body.message : undefined
  const rawRetry = response.headers.get('Retry-After')
  const retry = rawRetry && /^\d{1,6}$/.test(rawRetry) ? Number(rawRetry) : null
  const details: Record<number, string> = {
    204: 'Demo cookies cleared',
    401: 'No valid credential for this request',
    403: 'Request rejected. Check the demo session and try again.',
    429: 'Rate limit reached',
    503: 'The live demo server is not connected to this preview.',
  }
  return {
    status: response.status,
    detail: (details[response.status] ?? message ?? `Server returned HTTP ${response.status}`) + (retry === null ? '' : ` · Retry-After: ${retry}s`),
    retry,
  }
}

export async function callLab(path: string, method: Method): Promise<LabResult> {
  try {
    const headers = new Headers()
    if (method === 'POST') {
      const bootstrap = await fetchLab('/autoauth/csrf', 'GET')
      if (!bootstrap.ok) return describe(bootstrap)
      const { headerName, token } = await bootstrap.json()
      if (typeof headerName !== 'string' || typeof token !== 'string') throw new Error('CSRF bootstrap response missing')
      headers.set(headerName, token)
    }
    return describe(await fetchLab(path, method, headers))
  } catch {
    return { status: 0, detail: 'Could not reach the demo API.', retry: null }
  }
}
