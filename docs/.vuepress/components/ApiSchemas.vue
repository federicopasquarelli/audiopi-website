<script setup lang="ts">
// Every schema in docs/api/openapi.json: objects with their fields, enums
// with their values, unions with their variants. Generated at build time.
import { computed, ref } from 'vue'

import { apiData, schemaAnchor } from '../api-data'

const filter = ref('')
const schemaNames = new Set(apiData.schemas.map((s) => s.name))
const shown = computed(() => {
  const q = filter.value.trim().toLowerCase()
  return q ? apiData.schemas.filter((s) => s.name.toLowerCase().includes(q)) : apiData.schemas
})

function typeParts(type: string): { text: string; schema: boolean }[] {
  return type
    .split(/([A-Za-z_][A-Za-z0-9_]*)/)
    .filter((p) => p !== '')
    .map((text) => ({ text, schema: schemaNames.has(text) }))
}
</script>

<template>
  <div class="schemas">
    <input v-model="filter" class="filter" type="search" placeholder="Filter schemas by name…" aria-label="Filter schemas" />
    <p class="count">{{ shown.length }} of {{ apiData.schemas.length }} schemas</p>

    <section v-for="s in shown" :id="schemaAnchor(s.name)" :key="s.name" class="schema">
      <h3>
        <a :href="`#${schemaAnchor(s.name)}`" class="header-anchor">#</a>
        <code>{{ s.name }}</code>
        <span class="kind">{{ s.kind === 'union' ? 'one of' : s.kind }}</span>
      </h3>
      <div v-if="s.description" class="desc" v-html="s.description" />

      <table v-if="s.kind === 'object'">
        <thead>
          <tr><th>Field</th><th>Type</th><th>Description</th></tr>
        </thead>
        <tbody>
          <tr v-for="p in s.properties" :key="p.name">
            <td><code>{{ p.name }}</code><span v-if="p.required" class="req" title="required">*</span></td>
            <td class="type">
              <template v-for="(part, i) in typeParts(p.type)" :key="i">
                <a v-if="part.schema" :href="`#${schemaAnchor(part.text)}`">{{ part.text }}</a>
                <template v-else>{{ part.text }}</template>
              </template>
            </td>
            <td v-html="p.description" />
          </tr>
        </tbody>
      </table>

      <p v-else-if="s.kind === 'enum'" class="values">
        <code v-for="v in s.values" :key="v">{{ v }}</code>
      </p>

      <table v-else-if="s.kind === 'union'">
        <thead>
          <tr><th>Variant</th><th>Description</th></tr>
        </thead>
        <tbody>
          <tr v-for="(v, i) in s.variants" :key="i">
            <td class="type">
              <template v-for="(part, j) in typeParts(v.type)" :key="j">
                <a v-if="part.schema" :href="`#${schemaAnchor(part.text)}`">{{ part.text }}</a>
                <template v-else>{{ part.text }}</template>
              </template>
            </td>
            <td v-html="v.description" />
          </tr>
        </tbody>
      </table>

      <p v-else class="type">{{ s.type }}</p>
    </section>
  </div>
</template>

<style scoped>
.filter {
  width: 100%;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text);
  font: inherit;
}

.filter:focus {
  outline: 2px solid var(--vp-c-accent);
  outline-offset: 1px;
}

.count {
  color: var(--vp-c-text-subtle);
  font-size: 0.88rem;
}

.schema {
  scroll-margin-top: calc(var(--navbar-height) + 1rem);
  padding: 0.2rem 0 1rem;
  border-bottom: 1px solid var(--vp-c-divider);
}

.schema h3 {
  display: flex;
  align-items: baseline;
  gap: 0.6rem;
}

.kind {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-subtle);
}

.schema table {
  font-size: 0.88rem;
}

.type {
  font-family: var(--code-font-family, monospace);
  font-size: 0.84rem;
}

.req {
  color: var(--vp-c-red-text);
  margin-left: 0.15rem;
}

.values {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
</style>
