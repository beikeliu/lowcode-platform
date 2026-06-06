import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/lowcode-platform/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/react') || id.includes('/node_modules/react-dom')) {
            return 'react'
          }
          if (id.includes('/node_modules/antd') || id.includes('/node_modules/@ant-design')) {
            return 'antd'
          }
          if (id.includes('/node_modules/lucide-react')) {
            return 'icons'
          }
        },
      },
    },
  },
  plugins: [react()],
})
