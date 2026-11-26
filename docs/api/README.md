# API overview

The web app, `apctl`, plugins and your scripts all use the same public API,
so an API client can do everything the web app does.

| Transport | Address | For |
|---|---|---|
| REST | `http://audiopi.local/api/v1/…` | Reads, and every command |
| WebSocket | `ws://audiopi.local/api/v1/ws` | Events and snapshots, and the same commands |
| OpenAPI 3.1 | `GET /api/v1/openapi.json` | The machine-readable contract |

In development (`./dev.sh run`) the device is `http://localhost:7680`, and
debug builds also serve Swagger UI at `/api/docs`.

## The model

- Every command works over both REST and the WebSocket, through one
  function (`ap_api::commands::execute`), so names, parameters, results and
  error codes can't diverge. See [Commands](./commands.md).
- Reads (lists, the library, details) stay on REST.
- A command's effects come back as events, whichever way it was sent, so
  every open client sees the same state.
- A client subscribes, gets a snapshot, then live events. See
  [WebSocket](./websocket.md).
- The Rust types are the source of truth. The OpenAPI spec is generated from
  the handlers (utoipa), and the web app's TypeScript types from the spec.
  The [reference](./reference.md) and [schemas](./schemas.md) pages on this
  site are generated from it too.

## Conventions

| | |
|---|---|
| Bodies | JSON, UTF-8 |
| Errors | `{"error": {"code": "…", "message": "…"}}` with a matching HTTP status; `code` is stable, `message` is for people. See [Errors](./errors.md) |
| Paging | `offset` + `limit` (default 50, at most 500); pages are `{items, total, offset}` |
| Units | Times in ms (`_ms`), timestamps in Unix epoch ms (`_ts`, `_ms` for points in time), sizes in bytes |
| Position | No per-second ticks: `position_ms` was true at `position_ts`; clients add the time since while playing |
| Versioning | `/api/v1`; changes within v1 are additive only. Clients ignore unknown fields and event types. Breaking changes need `/api/v2` |
| Auth | None yet: open on the LAN, with a WebSocket `Origin` check. Optional password and scoped tokens are planned |
| CORS | Only for the [phone app](../development/phone-app.md)'s pages (`http://localhost`, `https://localhost`, `capacitor://localhost`), on the REST API and the WebSocket; other sites' pages get no CORS headers |

## Areas

| Area | REST | WebSocket topic |
|---|---|---|
| [System and settings](./rest/system.md) | `/system`, `/settings`, `/system/reboot`, `/fs/dirs` | `system` (always delivered) |
| [Library](./rest/library.md) | `/library/*` | `library` |
| [Player](./rest/player.md) | `/player/*` | `player` |
| [Queue](./rest/queue.md) | `/queue/*` | `queue` |
| [Playlists](./rest/playlists.md) | `/playlists/*` | `library` (`library.playlist`) |
| [Sources](./rest/sources.md) | `/sources/*` | `sources` |
| [Plugins](./rest/plugins.md) | `/plugins/*` | `plugins` |
| [Network](./rest/network.md) | `/network/*` | `network` |
| [Audio output](./rest/audio.md) | `/audio/*` | `audio` |
| Now playing colours | – | `cover` |
