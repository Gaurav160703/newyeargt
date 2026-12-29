import { defineConfig } from 'vite'
import { copyFileSync, readdirSync } from 'node:fs'
import { extname, resolve } from 'node:path'

export default defineConfig({
  plugins: [{
    name: 'copy-root-images',
    writeBundle(outputOptions) {
      const outputDirectory = resolve(process.cwd(), outputOptions.dir || 'dist')
      const imageFiles = readdirSync(process.cwd()).filter((file) =>
        ['.webp'].includes(extname(file).toLowerCase()),
      )

      imageFiles.forEach((file) => copyFileSync(resolve(process.cwd(), file), resolve(outputDirectory, file)))
    },
  }],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        importantMessage: resolve(process.cwd(), 'important-message.html'),
        thankYou: resolve(process.cwd(), 'thank-you.html'),
        admin: resolve(process.cwd(), 'admin.html'),
      },
    },
  },
})
