export const quota = 2
export const windowMs = 8_000

export type Reply = {
  id: number
  method: string
  status: number
  detail: string
}

export type Limit = {
  deadline: number
  used: number
  seq: number
  log: Reply[]
}

export const emptyLimit: Limit = { deadline: 0, used: 0, seq: 0, log: [] }

export function sendRequest(state: Limit, at: number): Limit {
  const deadline = at >= state.deadline ? at + windowMs : state.deadline
  const used = at >= state.deadline ? 0 : state.used
  const admitted = used < quota
  const id = state.seq + 1
  const reply: Reply = {
    id,
    method: 'GET /demo/resource',
    status: admitted ? 200 : 429,
    detail: admitted ? 'OK • request admitted' : 'Too Many Requests • Retry-After: ' + Math.ceil((deadline - at) / 1000) + 's',
  }
  return { deadline, used: used + Number(admitted), seq: id, log: [reply, ...state.log].slice(0, 4) }
}

export type AuthAction = 'sign-in' | 'request' | 'expire' | 'refresh' | 'sign-out'
type Access = 'absent' | 'active' | 'expired'
export type Auth = { access: Access; refresh: boolean; seq: number; log: Reply[] }
export const emptyAuth: Auth = { access: 'absent', refresh: false, seq: 0, log: [] }

export function transitionAuth(auth: Auth, action: AuthAction): Auth {
  const id = auth.seq + 1
  const record = (method: string, status: number, detail: string, access = auth.access, refresh = auth.refresh): Auth => ({
    access, refresh, seq: id, log: [{ id, method, status, detail }, ...auth.log].slice(0, 4),
  })
  switch (action) {
    case 'sign-in': return record('POST /demo/login', 200, 'Demo app verified a sample user and issued a cookie pair.', 'active', true)
    case 'request': return auth.access === 'active'
      ? record('GET /demo/profile', 200, 'OK • valid access token')
      : record('GET /demo/profile', 401, auth.access === 'expired' ? 'Unauthorized • access expired; refresh is not an access token' : 'Unauthorized • no access token')
    case 'expire': return auth.access === 'active' ? record('Demo clock', 0, 'Access expired. The refresh cookie is still available.', 'expired') : auth
    case 'refresh': return auth.refresh
      ? record('POST /demo/refresh', 200, 'Demo app validated refresh and issued a fresh pair.', 'active')
      : record('POST /demo/refresh', 401, 'Unauthorized • no refresh cookie')
    case 'sign-out': return record('POST /demo/logout', 204, 'Cleared demo cookies. Clearing cookies is not token revocation.', 'absent', false)
  }
}
