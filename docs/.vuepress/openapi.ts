// Reads AudioPi's OpenAPI spec (spec/openapi.json, copied by `./dev.sh spec`)
// and turns it into the small data set the API reference pages render:
// operations by tag, schemas, and the WebSocket commands. The spec stays the
// one source of truth; nothing here is written by hand.

import { readFileSync } from 'node:fs'
import type { App, Plugin } from 'vuepress/core'

type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
type JsonObject = { [key: string]: Json }

export interface ApiParam {
  name: string
  in: string
  required: boolean
  type: string
  description: string
}

export interface ApiResponse {
  status: string
  type: string
  description: string
}

export interface ApiOperation {
  method: string
  path: string
  summary: string
  description: string
  params: ApiParam[]
  body: string | null
  responses: ApiResponse[]
  command: string | null
}

export interface ApiTag {
  name: string
  description: string
  operations: ApiOperation[]
}

export interface ApiProperty {
  name: string
  type: string
  required: boolean
  description: string
}

export interface ApiSchema {
  name: string
  description: string
  kind: 'object' | 'enum' | 'union' | 'other'
  type: string
  properties: ApiProperty[]
  values: string[]
  variants: { type: string; description: string }[]
}

export interface ApiCommand {
  name: string
  description: string
  params: string | null
}

export interface ApiData {
  title: string
  version: string
  tags: ApiTag[]
  schemas: ApiSchema[]
  commands: ApiCommand[]
}

const METHODS = ['get', 'post', 'put', 'patch', 'delete']

const isObject = (v: Json | undefined): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: Json | undefined): string => (typeof v === 'string' ? v : '')
const obj = (v: Json | undefined): JsonObject => (isObject(v) ? v : {})
const arr = (v: Json | undefined): Json[] => (Array.isArray(v) ? v : [])

/** A schema as a short type expression: `QueueItem | null`, `string[]`, `"off" | "all"`. */
function typeOf(schema: Json | undefined): string {
  if (!isObject(schema)) return 'any JSON'
  const ref = str(schema.$ref)
  if (ref) return ref.split('/').pop() ?? ref
  if (Array.isArray(schema.enum)) return schema.enum.map((v) => JSON.stringify(v)).join(' | ')
  for (const key of ['oneOf', 'anyOf', 'allOf']) {
    const list = arr(schema[key])
    if (list.length) return list.map(typeOf).join(key === 'allOf' ? ' & ' : ' | ')
  }
  const t = schema.type
  if (Array.isArray(t)) {
    return t.map((one) => (one === 'array' ? `${typeOf(schema.items)}[]` : String(one))).join(' | ')
  }
  if (t === 'array') return `${typeOf(schema.items)}[]`
  if (t === 'object' && isObject(schema.additionalProperties)) return `{ [key]: ${typeOf(schema.additionalProperties)} }`
  if (typeof t === 'string') return t
  return 'any JSON'
}

/** The schema behind a request or response body, as a type expression. */
function bodyType(content: Json | undefined): string | null {
  const json = obj(obj(content)['application/json'])
  if (!('schema' in json)) {
    const other = Object.keys(obj(content))[0]
    return other ?? null
  }
  return typeOf(json.schema)
}

function schemaOf(name: string, schema: JsonObject, md: (s: string) => string): ApiSchema {
  const base = { name, description: md(str(schema.description)), type: typeOf(schema), properties: [], values: [], variants: [] }
  if (Array.isArray(schema.enum)) {
    return { ...base, kind: 'enum', values: schema.enum.map((v) => JSON.stringify(v)) }
  }
  const union = arr(schema.oneOf).length ? arr(schema.oneOf) : arr(schema.anyOf)
  if (union.length) {
    return {
      ...base,
      kind: 'union',
      variants: union.map((v) => {
        const variant = obj(v)
        // Tagged variants (`{"type": "url", "value": …}`) read better by their tag.
        const props = obj(variant.properties)
        const tag = Object.entries(props).find(([, p]) => Array.isArray(obj(p).enum) && arr(obj(p).enum).length === 1)
        const type = tag
          ? `{ ${Object.keys(props)
              .map((k) => (k === tag[0] ? `${k}: ${JSON.stringify(arr(obj(tag[1]).enum)[0])}` : `${k}: ${typeOf(props[k])}`))
              .join(', ')} }`
          : typeOf(variant)
        return { type, description: md(str(variant.description)) }
      }),
    }
  }
  if (isObject(schema.properties)) {
    const required = new Set(arr(schema.required).map(String))
    return {
      ...base,
      kind: 'object',
      properties: Object.entries(schema.properties).map(([prop, p]) => {
        const ps = obj(p)
        // `oneOf: [{$ref, description}, {type: null}]` keeps its text on the ref.
        const nested = arr(ps.oneOf).map(obj).find((v) => str(v.description))
        return {
          name: prop,
          type: typeOf(p),
          required: required.has(prop),
          description: md(str(ps.description) || str(nested?.description)),
        }
      }),
    }
  }
  return { ...base, kind: 'other' }
}

export function readApi(specPath: string, md: (s: string) => string, mdInline: (s: string) => string): ApiData {
  const spec = obj(JSON.parse(readFileSync(specPath, 'utf8')) as Json)
  const info = obj(spec.info)
  const schemas = obj(obj(spec.components).schemas)

  const tags: ApiTag[] = arr(spec.tags).map((t) => ({
    name: str(obj(t).name),
    description: str(obj(t).description),
    operations: [],
  }))
  const byName = new Map(tags.map((t) => [t.name, t]))

  for (const [path, item] of Object.entries(obj(spec.paths))) {
    for (const method of METHODS) {
      const op = obj(obj(item)[method])
      if (!Object.keys(op).length) continue
      const tagName = str(arr(op.tags)[0]) || 'other'
      let tag = byName.get(tagName)
      if (!tag) {
        tag = { name: tagName, description: '', operations: [] }
        tags.push(tag)
        byName.set(tagName, tag)
      }
      const description = str(op.description)
      const command = /WebSocket: `([a-z_]+\.[a-z_]+)`/.exec(description)?.[1] ?? null
      tag.operations.push({
        method: method.toUpperCase(),
        path,
        summary: mdInline(str(op.summary)),
        description: md(description),
        params: arr(op.parameters).map((p) => {
          const param = obj(p)
          return {
            name: str(param.name),
            in: str(param.in),
            required: param.required === true,
            type: typeOf(param.schema),
            description: mdInline(str(param.description)),
          }
        }),
        body: isObject(op.requestBody) ? bodyType(op.requestBody.content) : null,
        responses: Object.entries(obj(op.responses)).map(([status, r]) => ({
          status,
          type: bodyType(obj(r).content) ?? '',
          description: mdInline(str(obj(r).description)),
        })),
        command,
      })
    }
  }

  const commands: ApiCommand[] = arr(obj(schemas.Command).oneOf).map((v) => {
    const variant = obj(v)
    const props = obj(variant.properties)
    return {
      name: str(arr(obj(props.name).enum)[0]),
      description: mdInline(str(variant.description)),
      params: 'params' in props ? typeOf(props.params) : null,
    }
  })

  return {
    title: str(info.title),
    version: str(info.version),
    tags: tags.filter((t) => t.operations.length),
    schemas: Object.entries(schemas)
      .map(([name, s]) => schemaOf(name, obj(s), md))
      .sort((a, b) => a.name.localeCompare(b.name)),
    commands,
  }
}

const escape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * The spec's descriptions are plain text with `code` spans (and the odd
 * **bold** or [link](url)). Escaped first, so nothing in them is read as HTML.
 */
function inline(s: string): string {
  return escape(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\s*\n\s*/g, ' ')
}

const block = (s: string): string =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inline(p)}</p>`)
    .join('')

/** Writes the API data to `@temp/audiopi-api.js` for the reference components. */
export const openapiPlugin = (specPath: string): Plugin => ({
  name: 'audiopi-openapi',
  onPrepared: async (app: App) => {
    const data = readApi(specPath, block, inline)
    await app.writeTemp('audiopi-api.js', `export default ${JSON.stringify(data)}\n`)
  },
})
