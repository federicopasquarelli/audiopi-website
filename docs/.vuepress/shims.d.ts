// Written at build time by the openapi plugin (openapi.ts) from
// docs/api/openapi.json. Typed as unknown here; api-data.ts casts it.
declare module '@temp/audiopi-api.js' {
  const data: unknown
  export default data
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
