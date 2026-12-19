import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../lab-worker.js'

const env = { LAB_ORIGIN: 'https://origin.example', LAB_ORIGIN_GUARD: 'test-guard' }
const same = 'https://portfolio.example'

test('API only accepts the routes and methods in the playground', async () => {
  assert.equal((await worker.fetch(new Request(same + '/lab-api/unknown'), env)).status, 404)
  assert.equal((await worker.fetch(new Request(same + '/lab-api/limit'), env)).status, 405)
  assert.equal((await worker.fetch(new Request(same + '/lab-api/health'), {})).status, 503)
  assert.equal((await worker.fetch(new Request(same + '/lab-api/health', {
    headers: { origin: 'https://elsewhere.example' },
  }), env)).status, 403)
})

test('Worker forwards only playground cookies and trusted edge identity', async (t) => {
  const fetchCall = t.mock.method(globalThis, 'fetch', async (target, options) => {
    assert.equal(target.href, 'https://origin.example/lab-api/limit')
    assert.equal(options.method, 'POST')
    assert.equal(options.headers.get('x-portfolio-client'), '192.0.2.10')
    assert.equal(options.headers.get('x-portfolio-origin'), 'test-guard')
    assert.equal(options.headers.get('x-xsrf-token'), 'csrf-demo')
    assert.equal(options.headers.get('cookie'), 'PORTFOLIO_LAB_ACCESS=demo; XSRF-TOKEN=csrf-demo')
    assert.equal(options.headers.has('x-forwarded-for'), false)
    assert.equal(options.headers.has('authorization'), false)
    return new Response(null, { status: 429, headers: { 'Retry-After': '8' } })
  })
  const response = await worker.fetch(new Request(same + '/lab-api/limit?q=ignored', {
    method: 'POST', headers: {
      origin: same,
      'cf-connecting-ip': '192.0.2.10', 'x-forwarded-for': '192.0.2.20',
      'x-portfolio-client': '192.0.2.30', 'x-portfolio-origin': 'not-forwarded',
      'authorization': 'Bearer not-forwarded', 'x-xsrf-token': 'csrf-demo',
      'cookie': 'unrelated=private; PORTFOLIO_LAB_ACCESS=demo; XSRF-TOKEN=csrf-demo',
    },
  }), env)
  assert.equal(fetchCall.mock.callCount(), 1)
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Retry-After'), '8')
})
