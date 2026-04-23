import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    proxy: {
      // This connects your Frontend to your Backend
      '/api': {
        target: 'http://localhost:7001', 
        changeOrigin: true,
        secure: false,
      }
    }
  }
})