import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { view } from './view.js'

export { SITE, head, pages } from './pages.js'
export const render = ({ path }) => renderToString(createSSRApp(...view(path)))
