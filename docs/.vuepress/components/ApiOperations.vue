<script setup lang="ts">
// Every REST operation in docs/api/openapi.json, by tag. With `tag`, only
// that tag's. Generated at build time: nothing here is written by hand.
import { computed } from 'vue'

import { apiData, operationAnchor, schemaAnchor } from '../api-data'

const props = defineProps<{ tag?: string }>()

const tags = computed(() => (props.tag ? apiData.tags.filter((t) => t.name === props.tag) : apiData.tags))
const schemaNames = new Set(apiData.schemas.map((s) => s.name))

/** Splits a type expression so schema names become links. */
function typeParts(type: string): { text: string; schema: boolean }[] {
  return type
    .split(/([A-Za-z_][A-Za-z0-9_]*)/)
    .filter((p) => p !== '')
    .map((text) => ({ text, schema: schemaNames.has(text) }))
}

const statusClass = (status: string): string => `s${status.charAt(0)}`
</script>

<template>
  <div class="ops">
    <section v-for="t in tags" :key="t.name" class="tag">
      <h2 v-if="!props.tag" :id="`tag-${t.name}`" class="tag-title">
        <a :href="`#tag-${t.name}`" class="header-anchor">#</a>
        <span class="tag-name">{{ t.name }}</span>
        <span class="tag-desc">{{ t.description }}</span>
      </h2>

      <details v-for="op in t.operations" :id="operationAnchor(op.method, op.path)" :key="op.method + op.path" class="op">
        <summary>
          <span class="method" :class="op.method.toLowerCase()">{{ op.method }}</span>
          <code class="path">{{ op.path }}</code>
          <span class="summary" v-html="op.summary" />
        </summary>

        <div class="op-body">
          <div v-if="op.description" class="desc" v-html="op.description" />

          <div v-if="op.command" class="ws">
            Also over the WebSocket as <code>{{ op.command }}</code>
            (<a href="/api/websocket#commands">commands</a>).
          </div>

          <template v-if="op.params.length">
            <h4>Parameters</h4>
            <table>
              <thead>
                <tr><th>Name</th><th>In</th><th>Type</th><th>Description</th></tr>
              </thead>
              <tbody>
                <tr v-for="p in op.params" :key="p.in + p.name">
                  <td><code>{{ p.name }}</code><span v-if="p.required" class="req" title="required">*</span></td>
                  <td>{{ p.in }}</td>
                  <td class="type">
                    <template v-for="(part, i) in typeParts(p.type)" :key="i">
                      <a v-if="part.schema" :href="`/api/schemas#${schemaAnchor(part.text)}`">{{ part.text }}</a>
                      <template v-else>{{ part.text }}</template>
                    </template>
                  </td>
                  <td v-html="p.description" />
                </tr>
              </tbody>
            </table>
          </template>

          <template v-if="op.body">
            <h4>Request body</h4>
            <p class="type">
              <template v-for="(part, i) in typeParts(op.body)" :key="i">
                <a v-if="part.schema" :href="`/api/schemas#${schemaAnchor(part.text)}`">{{ part.text }}</a>
                <template v-else>{{ part.text }}</template>
              </template>
            </p>
          </template>

          <h4>Responses</h4>
          <table>
            <thead>
              <tr><th>Status</th><th>Body</th><th>When</th></tr>
            </thead>
            <tbody>
              <tr v-for="r in op.responses" :key="r.status">
                <td><span class="status" :class="statusClass(r.status)">{{ r.status }}</span></td>
                <td class="type">
                  <template v-for="(part, i) in typeParts(r.type)" :key="i">
                    <a v-if="part.schema" :href="`/api/schemas#${schemaAnchor(part.text)}`">{{ part.text }}</a>
                    <template v-else>{{ part.text }}</template>
                  </template>
                  <span v-if="!r.type" class="none">–</span>
                </td>
                <td v-html="r.description" />
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </section>
  </div>
</template>

<style scoped>
.tag + .tag {
  margin-top: 2.5rem;
}

.tag-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem;
}

.tag-name {
  text-transform: capitalize;
}

.tag-desc {
  font-size: 0.95rem;
  font-weight: 400;
  color: var(--vp-c-text-mute);
}

.op {
  margin: 0.6rem 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  scroll-margin-top: calc(var(--navbar-height) + 1rem);
}

.op[open] {
  border-color: color-mix(in srgb, var(--vp-c-accent) 45%, var(--vp-c-divider));
}

.op summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 0.9rem;
  cursor: pointer;
  list-style: none;
}

.op summary::-webkit-details-marker {
  display: none;
}

.method {
  min-width: 4.2rem;
  padding: 0.12rem 0.45rem;
  border-radius: 6px;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 800;
  text-align: center;
  letter-spacing: 0.04em;
}

.method.get { background: var(--ap-method-get); }
.method.post { background: var(--ap-method-post); }
.method.put { background: var(--ap-method-put); }
.method.patch { background: var(--ap-method-patch); }
.method.delete { background: var(--ap-method-delete); }

.path {
  font-weight: 600;
}

.summary {
  color: var(--vp-c-text-mute);
  font-size: 0.92rem;
}

.op-body {
  padding: 0.2rem 1rem 1rem;
  border-top: 1px solid var(--vp-c-divider);
}

.op-body h4 {
  margin: 1.1rem 0 0.4rem;
  font-size: 0.9rem;
}

.op-body table {
  margin: 0.4rem 0;
  font-size: 0.88rem;
}

.ws {
  margin-top: 0.8rem;
  padding: 0.45rem 0.7rem;
  border-radius: 8px;
  background: var(--vp-c-accent-soft);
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

.status {
  font-weight: 700;
  font-family: var(--code-font-family, monospace);
}

.status.s2 { color: var(--vp-c-green-text); }
.status.s3 { color: var(--vp-c-indigo-text); }
.status.s4 { color: var(--vp-c-yellow-text); }
.status.s5 { color: var(--vp-c-red-text); }

.none {
  color: var(--vp-c-text-subtle);
}
</style>
