<script setup lang="ts">
// The OpenAPI spec through vitepress-openapi's OASpec: the whole spec, or
// only `tags` (an area's REST page, without the spec's title and intro).
// The theme loads this component as its own chunk, so vitepress-openapi and
// the spec reach only the pages that use it.
import { getCurrentInstance } from 'vue'
import { OASpec, theme, useOpenapi } from 'vitepress-openapi/client'
import 'vitepress-openapi/dist/style.css'

// AudioPi's spec, copied into this repository by `./dev.sh spec`
// (scripts/fetch-spec.py) from the one `cargo test` writes.
import openapi from '../../../../spec/openapi.json'

defineProps<{ tags?: string[] }>()

// The spec has no `servers` (a device serves it about itself); the code
// samples take their base URL from the first one, so give them the device's
// usual address, as the rest of the docs do.
const spec = { ...openapi, servers: [{ url: 'http://audiopi.local' }] }

// vitepress-openapi's setup, usually in the theme's enhanceApp: done here,
// on the first API page (Vue skips a plugin it has installed already).
// Read-only: the device sends CORS headers only to the phone app's origins,
// so requests from this site couldn't reach it.
useOpenapi({ config: { operation: { hiddenSlots: ['playground', 'try-it', 'branding'] } } })
theme.enhanceApp({ app: getCurrentInstance()!.appContext.app })
</script>

<template>
  <OASpec :spec="spec" :tags="tags" :hide-info="Boolean(tags)" hide-servers />
</template>
