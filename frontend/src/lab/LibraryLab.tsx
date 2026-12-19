import { useEffect, useRef, useState } from 'react'
import { callLab } from './api'
import type { LabResult, Method } from './api'

type Reply = { id: number; request: string; status: number; detail: string }

function Console({ log, label }: { log: Reply[]; label: string }) {
  const latest = log[0]
  return (
    <div className="console">
      <div className="console-title"><span>{label}</span><span>{latest ? '#' + latest.id : 'READY'}</span></div>
      <p className="sr-only" role="status">{latest ? 'Event ' + latest.id + ': ' + (latest.status || '') + ' ' + latest.detail : 'Ready'}</p>
      {log.length ? (
        <ol aria-label={label}>
          {log.map((reply) => <li key={reply.id}>
            <code className={reply.status >= 400 || !reply.status ? 'status warn' : 'status'}>{reply.status || 'ERR'}</code>
            <div><code>{reply.request}</code><p>{reply.detail}</p></div>
          </li>)}
        </ol>
      ) : <p className="empty">Actions and responses will show up here.</p>}
    </div>
  )
}

function useRequests() {
  const [log, setLog] = useState<Reply[]>([])
  const nextId = useRef(0)
  const queue = useRef<Promise<void>>(Promise.resolve())

  function run(path: string, method: Method, count = 1, onResult?: (reply: LabResult) => void) {
    // Sequential requests also prevent two writes racing over the browser's cookie jar.
    queue.current = queue.current.then(async () => {
      for (let index = 0; index < count; index++) {
        const { status, detail, retry } = await callLab(path, method)
        const entry = { id: ++nextId.current, status, detail, request: method + ' ' + path }
        setLog((old) => [entry, ...old].slice(0, 4))
        onResult?.({ status, detail, retry })
        if (!status || status >= 500) break
      }
    })
  }
  return { log, run }
}

function LimitLab() {
  const { log, run } = useRequests()
  const [deadline, setDeadline] = useState(0)
  const [clock, setClock] = useState(0)

  useEffect(() => {
    if (!deadline) return
    const handle = window.setInterval(() => {
      const at = Date.now()
      setClock(at)
      if (at >= deadline) window.clearInterval(handle)
    }, 200)
    return () => window.clearInterval(handle)
  }, [deadline])

  function send(count: number) {
    run('/limit', 'POST', count, ({ retry }) => {
      if (retry === null) return
      const now = Date.now()
      setClock(now)
      setDeadline(now + retry * 1000)
    })
  }

  const seconds = Math.max(0, Math.ceil((deadline - clock) / 1000))
  return (
    <article className="lab-card" aria-labelledby="limit-title">
      <div className="lab-top"><p className="label">Rate limiting</p><a href="https://github.com/AutoSprings/AutoLimit">Source code</a></div>
      <h3 id="limit-title">AutoLimit</h3>
      <p>Send three requests in eight seconds. AutoLimit lets two through per IP, then the server returns <strong>429</strong> and tells you when you can retry.</p>
      <div className="readout"><span>2 requests / 8 seconds</span><span>{seconds ? `Retry in about ${seconds}s` : 'Live HTTP responses'}</span></div>
      <div className="controls">
        <button type="button" className="lab-primary" onClick={() => send(1)}>Send request</button>
        <button type="button" onClick={() => send(3)}>Send 3 quickly</button>
      </div>
      <Console label="Request log" log={log} />
    </article>
  )
}

function AuthLab() {
  const { log, run } = useRequests()
  return (
    <article className="lab-card" aria-labelledby="auth-title">
      <div className="lab-top"><p className="label">Authentication</p><a href="https://github.com/AutoSprings/AutoAuth">Source code</a></div>
      <h3 id="auth-title">AutoAuth</h3>
      <p>Call the protected API signed out, then sign in and try again. Wait about a minute for access to expire, then refresh and retry. No signup or personal info.</p>
      <div className="readout"><span>HttpOnly demo cookies</span><span>Refresh valid for 10 minutes</span></div>
      <div className="controls">
        <button type="button" className="lab-primary" onClick={() => run('/auth/sign-in', 'POST')}>Sign in as demo user</button>
        <button type="button" onClick={() => run('/auth/protected', 'GET')}>Call protected API</button>
        <button type="button" onClick={() => run('/auth/refresh', 'POST')}>Refresh access</button>
        <button type="button" onClick={() => run('/auth/sign-out', 'POST')}>Sign out</button>
      </div>
      <Console label="Auth log" log={log} />
    </article>
  )
}

export default function LibraryLab() {
  return (
    <section id="lab" className="lab section" aria-labelledby="lab-title">
      <div className="section-heading">
        <div><p className="label">Open-source playground</p><h2 id="lab-title">Try the libraries.</h2></div>
        <p>These buttons call a Spring Boot API that runs AutoLimit and AutoAuth. The logs show the server’s actual HTTP responses.</p>
      </div>
      <div className="lab-grid"><LimitLab /><AuthLab /></div>
    </section>
  )
}
