import App from './App.vue'
import ServicePage from './ServicePage.vue'
import { services } from './services.js'

// Which component a URL shows, with its props
export function view(url) {
  const path = url.replace(/(index\.html)?$/, '').replace(/([^/])$/, '$1/')
  return services.some((s) => s.path === path) ? [ServicePage, { path }] : [App]
}
