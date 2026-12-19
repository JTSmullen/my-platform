import { useEffect, useState } from 'react'
import { emptyAuth, emptyLimit, quota, sendRequest, transitionAuth, windowMs } from './models'
import type { AuthAction, Reply } from './models'

function Console({ log, label }: { log: Reply[]; label: string }) {
  const latest = log[0]
  return (
    <div className="console">
      <div className="console-title"><span>{label}</span><span>{latest ? '#' + latest.id : 'READY'}</span></div>
      <p className="sr-only" role="status">{latest ? 'Event ' + latest.id + ': ' + (latest.status || '') + ' ' + latest.detail : 'Ready'}</p>
      {log.length ? (
        <ol aria-label={label}>
          {log.map((reply) => <li key={reply.id}>
            <code className={reply.status >= 400 ? 'status warn' : 'status'}>{reply.status || 'SIM'}</code>
            <div><code>{reply.method}</code><p>{reply.detail}</p></div>
          </li>)}
        </ol>
      ) : <p className="empty">Actions and responses will show up here.</p>}
    </div>
  )
}

function LimitLab() {
  const [state, setState] = useState(emptyLimit)
  const [clock, setClock] = useState(0)

  useEffect(() => {
    if (!state.deadline) return
    const handle = window.setInterval(() => {
      const at = Date.now()
      setClock(at)
      if (at >= state.deadline) window.clearInterval(handle)
    }, 120)
    return () => window.clearInterval(handle)
  }, [state.deadline])

  function send(count: number) {
    const at = Date.now()
    setClock(at)
    setState((previous) => Array.from({ length: count }).reduce<typeof previous>((next) => sendRequest(next, at), previous))
  }

  const remaining = Math.max(0, Math.ceil((state.deadline - clock) / 1000))
  const used = remaining ? state.used : 0
  return (
    <article className="lab-card" aria-labelledby="limit-title">
      <div className="lab-top"><p className="label">Rate limiting</p><a href="https://github.com/AutoSprings/AutoLimit">Source code</a></div>
      <h3 id="limit-title">AutoLimit</h3>
      <p>Send three requests quickly. Two pass; the third gets a <strong>429</strong>. The first request starts a {windowMs / 1000}-second demo window.</p>
      <div className="readout">
        <span>{quota - used} of {quota} requests left</span>
        <span>{remaining ? 'Resets in ' + remaining + 's' : 'Window ready'}</span>
      </div>
      <div className="quota" aria-hidden="true">{Array.from({ length: quota }, (_, i) => <span key={i} className={i < used ? 'spent' : ''} />)}</div>
      <div className="controls">
        <button type="button" className="lab-primary" onClick={() => send(1)}>Send request</button>
        <button type="button" onClick={() => send(3)}>Send 3 at once</button>
        <button type="button" onClick={() => { setState(emptyLimit); setClock(0) }}>Reset</button>
      </div>
      <Console label="Request log" log={state.log} />
    </article>
  )
}

const authButtons: { action: AuthAction; label: string }[] = [
  { action: 'sign-in', label: 'Sign in as demo user' },
  { action: 'request', label: 'Call protected API' },
  { action: 'expire', label: 'Expire access' },
  { action: 'refresh', label: 'Refresh access' },
  { action: 'sign-out', label: 'Sign out' },
]

function AuthLab() {
  const [auth, setAuth] = useState(emptyAuth)
  return (
    <article className="lab-card" aria-labelledby="auth-title">
      <div className="lab-top"><p className="label">Authentication</p><a href="https://github.com/AutoSprings/AutoAuth">Source code</a></div>
      <h3 id="auth-title">AutoAuth</h3>
      <p>Call the protected API before and after sign-in. Then expire the access token, retry, and use refresh to get back in.</p>
      <div className="readout auth-readout"><span>Access: <strong>{auth.access}</strong></span><span>Refresh: <strong>{auth.refresh ? 'present' : 'absent'}</strong></span></div>
      <div className="controls">
        {authButtons.map(({ action, label }) => <button type="button" key={action} className={action === 'sign-in' ? 'lab-primary' : undefined} disabled={action === 'expire' && auth.access !== 'active'} onClick={() => setAuth((previous) => transitionAuth(previous, action))}>{label}</button>)}
      </div>
      <Console label="Auth log" log={auth.log} />
    </article>
  )
}

export default function LibraryLab() {
  return (
    <section id="lab" className="lab section" aria-labelledby="lab-title">
      <div className="section-heading">
        <div><p className="label">Open-source playground</p><h2 id="lab-title">Try the libraries.</h2></div>
        <p>These browser simulations model the Spring libraries’ behavior. No server requests, credentials, or real tokens are used.</p>
      </div>
      <div className="lab-grid"><LimitLab /><AuthLab /></div>
    </section>
  )
}
