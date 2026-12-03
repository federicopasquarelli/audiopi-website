// VitePress's default theme with AudioPi's accent and the site's components.
// Without its Inter fonts: the site uses Montserrat (style.css).
import DefaultTheme from 'vitepress/theme-without-fonts'
import type { Theme } from 'vitepress'
import { defineAsyncComponent } from 'vue'

import ArchitectureDiagram from './components/ArchitectureDiagram.vue'
import Landing from './components/Landing.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Landing', Landing)
    app.component('ArchitectureDiagram', ArchitectureDiagram)
    // The API pages' component: its own chunk, with vitepress-openapi and the
    // spec, so only those pages load them.
    app.component('ApiSpec', defineAsyncComponent(() => import('./components/ApiSpec.vue')))
  },
} satisfies Theme
