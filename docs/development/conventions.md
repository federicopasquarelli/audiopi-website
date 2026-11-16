# Conventions

## Hard requirements

These were decided and aren't reopened without a reason:

1. **A new, standalone distro** with its own API and conventions. Never
   emulate or copy another player's API, plugin format or paths.
2. **Spotify uses Spotify Soloist**, never librespot.
3. **No slskd.** Soulseek will come from slsk-web's crates.
4. **No audio fingerprinting.** Matching uses tags, file names, track numbers
   and durations.
5. **Pi Zero 2 W (512 MB) and Pi 3B+ are fully supported**, arm64 only. New
   work is checked against the budgets.
6. **MIT OR Apache-2.0.** `audiopid` links no GPL or LGPL code.
7. **First streaming services after Spotify:** SoundCloud and Bandcamp.
8. **Lightweight above all.** Native Rust in `audiopid` over extra daemons or
   heavy runtimes. No Node, Python, .NET or Docker on the device.

## Rules

- **Never install anything on the host.** Every toolchain runs in Docker.
- **Docker is for development only.** Nothing in the product assumes it.
- **Never edit generated files:** `docs/api/openapi.json`,
  `ui/packages/api/src/schema.d.ts`, the shadcn-vue components in
  `ui/apps/web/src/components/ui/`.
- **Panics unwind** in every profile; tag parsing runs in `spawn_blocking`
  behind `catch_unwind`.
- **Every new dependency gets a license check.** GPL/LGPL crates are rejected.
- **Record every change to the device in `os/`** (or a plugin's scripts).
- **Never print or commit** `.env`, `secrets.toml` or Soloist credentials.

## Rust (`core/`)

- Edition 2024, `unsafe_code = "forbid"`, clippy `-D warnings`
  (`unwrap_used` and `dbg_macro` warn), rustfmt width 120.
- One crate per area; crates talk through typed channels and `ap-events`.
- Blocking work goes in `spawn_blocking` or a dedicated pool.
- Settings are typed structs in `ap-config` with defaults and garde rules,
  each with a matching `*Patch` (a test checks they mirror). Each setting has
  its own UI component; no generated form, no ad-hoc config files.
- Prefer a well-known crate over hand-written utilities, if it doesn't cost
  performance or pull in old dependency trees.
- Persistent data under `/data`; the root is read-only on the device.
- File paths from the API are normalized and must resolve inside a library
  root.

## TypeScript and the web app (`ui/`)

- **Never `any`.** Untrusted data (WebSocket frames, `JSON.parse`,
  `res.json()`) is `unknown`, narrowed with type guards or cast to a
  generated type.
- **API calls through `api`** (openapi-fetch): typed requests and responses,
  no hand-written fetch, no response casts.
- **shadcn-vue components with their default look.** Class overrides are for
  layout only; theme changes go in tokens.
- **Mobile first.** The phone layout is the default, `md` (768 px) and up gets
  the sidebar. Touch targets ≥ 36 px, safe-area insets.
- **vue-i18n for every string**, in English, Danish, French, German,
  Italian, Portuguese (Brazilian), Spanish and Swedish (each typed against
  `en`, so none can miss a key).
- **Live data from WebSocket subscriptions, never polling.**
- Long lists are virtualized; routes and heavy dialogs are lazy chunks.
- **No external requests** (fonts, CDNs, analytics), except a source's own
  artwork URLs.

## Sources

- **No source-specific code in the core or the web app.** Extend the
  contract instead.
- Sources render through generic browse nodes; a custom panel is a last
  resort.
- Sign-in, secrets, settings, rate limiting, artwork, supervision, PipeWire
  routing, hotplug and scrobbling are core services.
- New sources are plugins; their texts go in their manifest.

## API

- **Every command over REST and the WebSocket**, through
  `ap_api::commands::execute`. A new command is a `Command` variant, its
  `execute` arm and a REST route.
- **Rust types are the source of truth, through OpenAPI.** Every handler has a
  `#[utoipa::path]` and is registered with `routes!()`.
- **Pages are 50 items** (`offset` + `limit`, max 500, `{items, total,
  offset}`).
- Units: ms, bytes, bytes/s, Unix epoch ms.
- v1 is additive only.
