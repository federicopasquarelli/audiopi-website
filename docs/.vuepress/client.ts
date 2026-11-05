import { defineClientConfig } from 'vuepress/client'

import ApiOperations from './components/ApiOperations.vue'
import ApiSchemas from './components/ApiSchemas.vue'
import ArchitectureDiagram from './components/ArchitectureDiagram.vue'
import Landing from './components/Landing.vue'
import WsCommands from './components/WsCommands.vue'

export default defineClientConfig({
  enhance({ app }) {
    app.component('Landing', Landing)
    app.component('ApiOperations', ApiOperations)
    app.component('ApiSchemas', ApiSchemas)
    app.component('WsCommands', WsCommands)
    app.component('ArchitectureDiagram', ArchitectureDiagram)
  },
})
