import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/NVR': {
        target: 'https://jtmctrafficcctv3.gov.taipei',
        changeOrigin: true,
        secure: false,
        headers: {
            'Referer': 'https://jtmctrafficcctv3.gov.taipei/'
        }
      }
    }
  }
})
