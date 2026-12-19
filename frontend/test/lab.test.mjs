import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyAuth, emptyLimit, sendRequest, transitionAuth } from '../src/lab/models.ts'

test('the third rapid request is limited and does not extend the window', () => {
  let state = emptyLimit
  for (let i = 0; i < 3; i++) state = sendRequest(state, 10_000 + i)
  assert.deepEqual(state.log.map((reply) => reply.status), [429, 200, 200])
  assert.equal(state.deadline, 18_000)
  assert.match(sendRequest(state, 17_999).log[0].detail, /Retry-After: 1s$/)
  assert.equal(sendRequest(state, 18_000).log[0].status, 200)
})

test('the protected call requires active access, including after logout', () => {
  let state = emptyAuth
  const steps = [
    ['request', 401], ['sign-in', 200], ['request', 200],
    ['expire', 0], ['request', 401], ['refresh', 200], ['request', 200],
    ['sign-out', 204], ['request', 401], ['refresh', 401],
  ]
  for (const [action, status] of steps) {
    state = transitionAuth(state, action)
    assert.equal(state.log[0].status, status, action)
  }
})
