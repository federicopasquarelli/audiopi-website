# Changing the API

The Rust types are the source of truth, and everything else is generated
from them.

```
Rust handlers + types ──utoipa──▶ docs/api/openapi.json ──openapi-typescript──▶ schema.d.ts
                                          │                                       │
                                          └──▶ this website's reference           └──▶ the web app's typed client
                                               (its copy, ./dev.sh spec)
```

## Steps

1. Add or change the handler, with its `#[utoipa::path]`: path, params,
   body, every response status. Register it with `routes!()` in an
   `OpenApiRouter`, so routes and spec can't drift. Types derive `ToSchema`
   (query structs `IntoParams`). Schemas no route registers (WebSocket
   payloads, enums only in query params) go in `ApiDoc`'s `components`.
2. For a command, add a `Command` variant and its `execute` arm. The REST
   route is a thin adapter around `execute`. Mention its WebSocket name in
   the route's description (``WebSocket: `queue.replace`.``): this website
   picks it up from there.
3. Run the tests. `scripts/cargo.sh test` writes `docs/api/openapi.json`.
   Tests check every route is in the spec, that there are no dangling
   `$ref`s, and that `SettingsPatch` mirrors `Settings`.
4. Build the web app. `npm run generate` regenerates
   `ui/packages/api/src/schema.d.ts`.
5. Update the docs in the same change: `docs/api/rest.md`,
   `docs/api/websocket.md`, and the matching page here. The
   [reference](../api/reference.md), [schemas](../api/schemas.md) and
   [commands](../api/commands.md) pages are built from the website's own
   copy of the spec: run `./dev.sh spec` in the website repository and
   commit `spec/openapi.json` with the pages that describe the change.

CI fails if `openapi.json` or `schema.d.ts` aren't up to date.

## Rules

- v1 changes are additive only: new fields, endpoints and events. Clients ignore
  unknown ones. A breaking change needs `/api/v2`.
- Errors are `{"error": {"code", "message"}}` with a matching status; a
  `code` never changes meaning once shipped.
- Reads stay on REST; the socket carries events and commands.
- One `player.state` per change, after it took place, and none while
  nothing changes. There are no periodic events or position ticks; clients
  interpolate.
