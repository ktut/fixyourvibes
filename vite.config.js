import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { head, pages } from './src/pages.js'

export default defineConfig({
  plugins: [
    vue(),
    {
      // the build fills this slot per page, in scripts/prerender.mjs
      name: 'dev-page-head',
      apply: 'serve',
      transformIndexHtml: (html, { originalUrl = '/' }) =>
        html.replace('<!--page-head-->', () => head(pages.find((p) => p.path === originalUrl.split('?')[0]) ?? pages[0]))
    }
  ]
})
