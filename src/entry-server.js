import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'

export { SITE, head, pages } from './pages.js'
export const render = () => renderToString(createSSRApp(App))
