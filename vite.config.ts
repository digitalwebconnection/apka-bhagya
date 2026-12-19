import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('/three/') || id.includes('\\three\\')) {
            return 'three-vendor'
          }
          if (id.includes('@react-three')) {
            return 'react-three-vendor'
          }
          if (id.includes('framer-motion')) {
            return 'framer-motion-vendor'
          }
          return undefined
        },
      },
    },
  },
})
