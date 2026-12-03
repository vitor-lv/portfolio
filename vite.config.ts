import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const ROUTES = ['case', 'login', 'analyze']
const SECRETS = ['CASES_PASSWORD', 'CMS_PASSWORD', 'WORKSPACE_PASSWORD', 'ANTHROPIC_API_KEY']

// Em produção a Vercel executa api/*.ts; aqui o dev server faz o mesmo papel.
function localApi(mode: string): Plugin {
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '')
      for (const key of SECRETS) process.env[key] ??= env[key] ?? ''
      server.middlewares.use(async (req, res, next) => {
        const route = req.url?.split('?')[0].replace('/api/', '')
        if (!req.url?.startsWith('/api/') || !route || !ROUTES.includes(route)) return next()
        try {
          const mod = await server.ssrLoadModule(`/api/${route}.ts`)
          await mod.default(req, res)
        } catch (err) {
          next(err)
        }
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(mode)],
}))
