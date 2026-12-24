import { createApp, createSSRApp } from 'vue'
import '@fontsource-variable/archivo/wdth.css'
import './styles/reset.css'
import App from './App.vue'

// The production HTML already contains the page, so take it over in place
const root = document.getElementById('app')
const create = root.firstElementChild ? createSSRApp : createApp
create(App).mount(root)
