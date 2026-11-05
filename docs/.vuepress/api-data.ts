// The API data the openapi plugin generated from docs/api/openapi.json.
import raw from '@temp/audiopi-api.js'

import type { ApiData } from './openapi'

export const apiData = raw as ApiData

/** Anchor id of a schema on the Schemas page. */
export const schemaAnchor = (name: string): string => `schema-${name.toLowerCase()}`

/** Anchor id of an operation on the Reference page. */
export const operationAnchor = (method: string, path: string): string =>
  `${method} ${path.replace('/api/v1', '')}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
