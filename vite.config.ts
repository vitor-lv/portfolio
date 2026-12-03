import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Em produção a Vercel executa api/case.ts; aqui o dev server faz o mesmo papel.
function caseApi(mode: string): Plugin {
  return {
    name: 'case-api',
    apply: 'serve',
    configureServer(server) {
      process.env.CASES_PASSWORD ??= loadEnv(mode, process.cwd(), 'CASES_').CASES_PASSWORD
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== '/api/case') return next()
        try {
          const mod = await server.ssrLoadModule('/api/case.ts')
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
  plugins: [react(), caseApi(mode)],
}))
