import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {

  // Carga correctamente tus variables de entorno (.env)
  const env = loadEnv(mode, process.cwd(), '')

  return {

    /**
     * BASE:
     * - Desarrollo local (npm run dev): '/'
     * - Producción (npm run build): '/ofer/' para regentis.app/ofer/
     */
    base: mode === 'production' ? '/ofer/' : '/',

    plugins: [
      vue(),
      tailwindcss()
    ]

  }

})