# audiopid and its crates

`audiopid` is a Rust workspace (`core/`) built into one binary. Each area is
its own crate, and crates communicate through typed channels and
`ap-events` instead of shared mutable state.

| Crate | Responsibility |
|---|---|
| `audiopid` | The binary: config, wiring, lifecycle |
| `ap-api` | axum router: REST, the WebSocket hub, `commands::execute`, the embedded web app, the OpenAPI spec (utoipa) |
| `ap-events` | The event bus, topics, per-connection `seq`, snapshots |
| `ap-config` | Typed settings with defaults and garde rules, JSON merge patches, atomic saves |
| `ap-model` | The public API's types, shared by the crates that make them and by plugins that read the API |
| `ap-notify` | Notifications: the list in `/data/state/notifications.json`, the declared kinds, the `notifications` topic |
| `ap-util` | Small shared helpers: atomic file writes, delayed saving, lock helpers |
| `ap-player` | The queue, play order, shuffle/repeat, undo, transport, volume, receiver hand-over |
| `ap-engine` | The audio engine: decoding, gapless, crossfade, ReplayGain, streams, a PipeWire stream (CoreAudio on macOS) |
| `ap-audio` | The audio switch: a PipeWire session that mutes every source's stream but the holder's; sample rate and mono |
| `ap-library` | The SQLite index, the scanner, browse and search queries, play history, playlists, cover thumbnails and palettes |
| `ap-tags` | Reading and writing tags (lofty), safe writes |
| `ap-source` | The source contract (`Source` trait, manifest, nodes, items, `Playable`), the registry routing URIs, process helpers |
| `ap-stream` | The local stream proxy the engine plays SoundCloud's HLS and YouTube's files through |
| `ap-plugins` | Plugin catalogue, install/uninstall through systemd, supervision, settings and secrets, `ExternalSource` |
| `ap-plugin-sdk` | The Source Plugin Protocol and the plugin-side runtime |
| `ap-net` | NetworkManager over D-Bus: Wi-Fi, the setup hotspot, the captive portal |
| `ap-system` | Audio output and boot config, reboot/shutdown via logind, mount watching |
| `apctl` | A command-line client for the API |
| `src-local` (`core/sources/`) | The built-in `local` source: the library |

## The shared stack

| Concern | Choice |
|---|---|
| Async runtime | tokio |
| HTTP / WebSocket | axum 0.8 |
| Database | SQLite through rusqlite, bundled and statically linked |
| Tags | lofty |
| API spec and TS types | utoipa → OpenAPI 3.1 → openapi-typescript + openapi-fetch |
| D-Bus | zbus (pure Rust) |
| PipeWire | the `pipewire` crate (MIT, linking libpipewire, MIT) |
| HTTP client | rustls with bundled roots; no OpenSSL |
| Logging | tracing |

## Rules the code follows

- Edition 2024, `unsafe_code = "forbid"`, clippy with `-D warnings`.
- Panics unwind in every profile, so a tag parser panicking on a malformed
  file doesn't take down playback.
- Blocking work (tag I/O, large SQLite batches) runs in `spawn_blocking` or a
  dedicated thread, never on the async runtime.
- No GPL or LGPL code is linked in, and every dependency gets a license
  check.
- Release builds: `opt-level = "s"`, fat LTO, one codegen unit, stripped.

## The web app inside

The web app (Vue 3 + TypeScript + Tailwind + shadcn-vue, in `ui/`) is a
static build that `audiopid` serves itself: embedded in release builds, read
from disk in debug builds. There is no frontend server. Files over 1 KiB are
kept only gzipped; `audiopid` sends them as they are, or gunzips them for a
client without gzip. Every non-API path answers with `index.html`, so the
app's own URLs work.
