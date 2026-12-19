import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { ProxyOptions } from 'vite'

const labProxy: ProxyOptions = {
  target: 'http://127.0.0.1:8088',
  configure(proxy) {
    proxy.on('proxyReq', (upstream, incoming) => {
      const { host, origin } = incoming.headers
      // Mirror the Worker for same-origin localhost traffic only. Preserve
      // unrelated origins so the API's CORS and CSRF checks still apply.
      if (host && /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) && origin === `http://${host}`) {
        upstream.removeHeader('origin')
      }
    })
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/lab-api': labProxy } },
  preview: { proxy: { '/lab-api': labProxy } },
})
