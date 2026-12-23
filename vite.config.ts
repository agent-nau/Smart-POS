import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

function websitePageFiles(): Plugin {
  return {
    name: 'smart-pos-website-page-files',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (!index || index.type !== 'asset') return
        for (const fileName of ['privacy/index.html', 'terms/index.html', '404.html']) {
          this.emitFile({ type: 'asset', fileName, source: index.source })
        }
      },
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: mode === 'native' ? './' : '/',
  plugins: [react(), tailwindcss(), ...(mode === 'native' ? [] : [websitePageFiles()])],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
}))
