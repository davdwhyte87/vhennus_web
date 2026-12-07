import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Unity WebGL builds in public/games ship gzip-compressed `.unityweb` files. The browser only
 * unpacks them when they are served with `Content-Encoding: gzip`, so the dev and preview
 * servers add that header (production does the same in vercel.json).
 */
function unityWebHeaders(): Plugin {
  const setHeaders = (url: string | undefined, res: { setHeader: (k: string, v: string) => void }) => {
    if (!url || !url.startsWith('/games/') || !url.split('?')[0].endsWith('.unityweb')) return
    res.setHeader('Content-Encoding', 'gzip')
    if (url.includes('.wasm.')) res.setHeader('Content-Type', 'application/wasm')
    else if (url.includes('.js.')) res.setHeader('Content-Type', 'application/javascript')
    else res.setHeader('Content-Type', 'application/octet-stream')
  }
  return {
    name: 'unity-web-headers',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        setHeaders(req.url, res)
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        setHeaders(req.url, res)
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [unityWebHeaders(), tailwindcss(), react()],

  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: true,
  },

  base: '/',
})
