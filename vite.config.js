import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import irabHandler from './api/irab.js'
import tashkilHandler from './api/tashkil.js'

// Plugin lokal: menyajikan /api/* di dev server Vite (tanpa perlu `vercel dev`).
// Di produksi Vercel, file api/*.js otomatis jadi serverless function — tidak terpengaruh ini.
function localApiPlugin(env) {
  // Sediakan env (GEMINI_API_KEY dll) ke handler via process.env.
  for (const [k, v] of Object.entries(env)) {
    if (v && !process.env[k]) process.env[k] = v
  }

  const routes = {
    '/api/irab': irabHandler,
    '/api/tashkil': tashkilHandler,
  }

  return {
    name: 'local-api',
    configureServer(server) {
      for (const [path, handler] of Object.entries(routes)) {
        server.middlewares.use(path, async (req, res) => {
          // Shim agar res mendukung gaya Express/Vercel (status().json()).
          res.status = (code) => {
            res.statusCode = code
            return res
          }
          res.json = (obj) => {
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(obj))
            return res
          }
          try {
            await handler(req, res)
          } catch (err) {
            if (!res.headersSent) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Server error', message: err.message }))
            }
          }
        })
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), localApiPlugin(env)],
    server: {
      port: 3000,
    },
  }
})
