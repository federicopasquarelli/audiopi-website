# Architecture

AudioPi is one small Rust daemon, `audiopid`, on a minimal Debian Trixie
arm64 system. Everything AudioPi does is in that daemon; separate processes
are kept only for programs AudioPi doesn't write (MPD, PipeWire, Soloist,
BlueZ, shairport-sync, NetworkManager) and for plugins.

<ArchitectureDiagram />

## The pieces

| Layer | What | Why |
|---|---|---|
| **Clients** | The web app, `apctl`, scripts, integrations | They all use the same public API. Nothing the web app does is unavailable to a script |
| **`audiopid`** | One Rust binary: API, queue, library, sources, plugins, network, system | One process keeps RAM low, avoids internal network hops, and lets one event bus drive the whole API |
| **Plugins** | Sources that are their own programs: Spotify, AirPlay, Bluetooth, SoundCloud, Bandcamp | Process isolation for fragile or third-party integrations; each costs nothing while uninstalled |
| **Engines** | MPD (playback), PipeWire + WirePlumber (the audio graph), NetworkManager, BlueZ | Proven programs, run as separate processes, so GPL code is never linked into `audiopid` |
| **OS** | Stock Raspberry Pi OS Lite (Trixie, 64-bit); AudioPi in `/opt/audiopi`, its data in `/data` | Raspberry Pi firmware, kernels, DAC overlays, partitions and Imager's settings come ready-made |

## Principles

- **One API for everything.** REST for reads and commands, a WebSocket for
  events and the same commands. Both run the same code. → [API](../api/README.md)
- **Sources are plugins.** The core knows nothing about any one source; the
  player only knows URIs. → [Sources](./sources.md)
- **AudioPi owns the queue.** MPD only plays a window of it. → [The queue](./queue.md)
- **Only the holder is heard.** One source holds the output; PipeWire mutes
  every other. → [Hand-over](./arbitration.md)
- **Isolation inside the process.** Modules run as their own supervised tasks
  and talk through typed channels and the event bus. Tag parsing runs off the
  async runtime behind `catch_unwind`, and panics unwind, so a malformed file
  can't stop playback.
- **Light above all.** Budgets set by the 512 MB Zero 2 W. No Node, Python,
  .NET or Docker on the device.

## A request, end to end

Pressing **Play** on an album in the web app:

1. The app sends `{"op": "command", "command": {"name": "queue.replace",
   "params": {"items": ["local:album/3"]}}}` over the WebSocket.
2. `ap_api::commands::execute` runs it (the same function `POST
   /api/v1/queue/replace` calls).
3. `ap-player` asks the source registry to **expand** `local:album/3`; the
   `local` source returns the album's tracks in play order.
4. The player replaces the queue, keeps an undo snapshot, and **resolves**
   the first item: the `local` source answers with the file's path.
5. MPD gets the current item and the next one, and starts playing.
6. Once MPD has started, the player publishes one `queue.changed` and one
   `player.state` to every subscribed client, the app included. The
   command's own reply carries the same state.
