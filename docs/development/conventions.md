# Conventions

## Hard requirements

These were decided and aren't reopened without a reason:

1. AudioPi is a new, standalone distro with its own API and conventions.
   It never emulates or copies another player's API, plugin format or
   paths.
2. Spotify uses Spotify Soloist, never librespot.
3. No slskd. The Soulseek plugin is AudioPi's own client, in
   `plugins/soulseek`.
4. No audio fingerprinting: matching uses tags, file names, track numbers
   and durations.
5. The Pi Zero 2 W (512 MB) and Pi 3B+ are fully supported, arm64 only.
   New work is checked against the budgets.
6. The license is MIT OR Apache-2.0, and `audiopid` links no GPL or LGPL
   code.
7. The first streaming services after Spotify are SoundCloud and Bandcamp.
8. Staying light comes first: native Rust in `audiopid` over extra daemons
   or heavy runtimes, and no Node, Python, .NET or Docker on the device.

## Rules

- Never install anything on the host; every toolchain runs in Docker.
- Docker is for development only, and nothing in the product assumes it.
- Never edit generated files (`docs/api/openapi.json`,
  `ui/packages/api/src/schema.d.ts`, the shadcn-vue components in
  `ui/apps/web/src/components/ui/`).
- Panics unwind in every profile; tag parsing runs in `spawn_blocking`
  behind `catch_unwind`.
- Every new dependency gets a license check, and GPL/LGPL crates are
  rejected.
- Record every change to the device in `os/` (or a plugin's scripts).
- Never print or commit `.env`, `secrets.toml` or Soloist credentials.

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
- Persistent data under `/data`, AudioPi's programs in `/opt/audiopi`.
- File paths from the API are normalized and must resolve inside a library
  root.

## TypeScript and the web app (`ui/`)

- Never use `any`. Untrusted data (WebSocket frames, `JSON.parse`,
  `res.json()`) is `unknown`, narrowed with type guards or cast to a
  generated type.
- API calls go through `api` (openapi-fetch): typed requests and
  responses, no hand-written fetch, no response casts.
- Use shadcn-vue components with their default look. Class overrides are
  for layout only; theme changes go in tokens.
- Mobile first: the phone layout is the default, `md` (768 px) and up gets
  the sidebar. Touch targets ≥ 36 px, safe-area insets.
- Every string goes through vue-i18n, in English, Danish, French, German,
  Italian, Portuguese (Brazilian), Spanish and Swedish (each typed against
  `en`, so none can miss a key).
- Live data comes from WebSocket subscriptions, never polling.
- Long lists are virtualized; routes and heavy dialogs are lazy chunks.
- No external requests (fonts, CDNs, analytics), except a source's own
  artwork URLs.

## Sources

- No source-specific code goes in the core or the web app. Extend the
  contract instead.
- Sources render through generic browse nodes; a custom panel is a last
  resort.
- Sign-in, secrets, settings, rate limiting, artwork, supervision, PipeWire
  routing, hotplug and scrobbling are core services.
- New sources are plugins; their texts go in their manifest.

## API

- Every command works over REST and the WebSocket, through
  `ap_api::commands::execute`. A new command is a `Command` variant, its
  `execute` arm and a REST route.
- Rust types are the source of truth, through OpenAPI. Every handler has a
  `#[utoipa::path]` and is registered with `routes!()`.
- Pages are 50 items (`offset` + `limit`, max 500, `{items, total,
  offset}`).
- Units: ms, bytes, bytes/s, Unix epoch ms.
- v1 is additive only.
