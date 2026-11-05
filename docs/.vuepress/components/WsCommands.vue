<script setup lang="ts">
// Every WebSocket command, from the spec's `Command` schema.
import { apiData, schemaAnchor } from '../api-data'

const schemaNames = new Set(apiData.schemas.map((s) => s.name))

function typeParts(type: string): { text: string; schema: boolean }[] {
  return type
    .split(/([A-Za-z_][A-Za-z0-9_]*)/)
    .filter((p) => p !== '')
    .map((text) => ({ text, schema: schemaNames.has(text) }))
}
</script>

<template>
  <table class="commands">
    <thead>
      <tr><th>Command</th><th><code>params</code></th><th>REST route and notes</th></tr>
    </thead>
    <tbody>
      <tr v-for="c in apiData.commands" :key="c.name">
        <td><code>{{ c.name }}</code></td>
        <td class="type">
          <template v-if="c.params">
            <template v-for="(part, i) in typeParts(c.params)" :key="i">
              <a v-if="part.schema" :href="`/api/schemas#${schemaAnchor(part.text)}`">{{ part.text }}</a>
              <template v-else>{{ part.text }}</template>
            </template>
          </template>
          <span v-else class="none">–</span>
        </td>
        <td v-html="c.description" />
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.commands {
  font-size: 0.9rem;
}

.type {
  font-family: var(--code-font-family, monospace);
  font-size: 0.84rem;
}

.none {
  color: var(--vp-c-text-subtle);
}
</style>
