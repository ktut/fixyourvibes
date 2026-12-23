import { createApp, createSSRApp } from 'vue'
import '@fontsource-variable/archivo/wdth.css'
import './styles/reset.css'
import { view } from './view.js'

// The production HTML already contains the page, so take it over in place
const root = document.getElementById('app')
const create = root.firstElementChild ? createSSRApp : createApp
create(...view(window.location.pathname)).mount(root)
