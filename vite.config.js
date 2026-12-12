import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)/,
            },
            {
              name: 'motion-vendor',
              test: /node_modules[\\/]framer-motion/,
            },
            {
              name: 'gsap-vendor',
              test: /node_modules[\\/](gsap|lenis)/,
            },
            {
              name: 'three-vendor',
              test: /node_modules[\\/](three|@react-three)/,
            },
          ],
        },
      },
    },
  },
})
