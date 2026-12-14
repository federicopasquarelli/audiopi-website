# Plugins

A **plugin** is a music source that runs as its own program. `audiopid`
starts it, talks to it over a Unix socket, and treats it like any built-in
source, so the player, the API and the web app can't tell them apart. Spotify,
AirPlay, Bluetooth, SoundCloud and Bandcamp are all plugins.

## Before you start

- No source-specific code goes in the core or the web app. A plugin uses
  the contract as it is. If it needs something the contract lacks (a
  capability, a node kind, a `Playable` variant), extend the contract in
  `ap-source` so every source can use it.
- Pick the kind:

  | Kind | Who picks the music | Audio path |
  |---|---|---|
  | `catalogue` | The AudioPi app: browse and queue | The plugin `resolve`s an item to a file or URL; AudioPi's engine plays it |
  | `receiver` | An app on another device | The plugin's program plays into PipeWire and reports what's playing |
  | `live` | A signal on a physical input | Not supported by plugins yet |
  | `service` | Nobody: no music of its own | None: it adds to what any source plays (`lyrics`), or follows it (`now_playing`: a display) |

- Keep it light. Every installed plugin costs a process (≈ 2–4 MB), and
  AudioPi runs on a 512 MB Zero 2 W. Use
  `#[tokio::main(flavor = "current_thread")]` and only the dependencies you
  need.
- License it MIT OR Apache-2.0, like the rest of the workspace. GPL
  programs may only run as separate processes.
- Unofficial integrations (undocumented APIs, scraping) are always plugins,
  never built-in sources.

## Anatomy

```
plugins/<id>/
├─ plugin.toml      the manifest: identity, kind, capabilities, settings, texts
├─ install.sh       run as root when the user installs the plugin
├─ uninstall.sh     run as root when the user uninstalls it
├─ Cargo.toml       a workspace crate (the workspace includes ../plugins/*)
├─ src/
│  ├─ main.rs       a few lines: ap_plugin_sdk::run(...)
│  ├─ lib.rs        the plugin: implements ap_plugin_sdk::Plugin
│  └─ tests.rs
└─ ui/              optional: its own Vue components, placed in the app's slots
   ├─ <Name>.vue    one per [[ui]] entry in the manifest
   └─ lib/          what they share (any subfolder: not slot components)
```

- `<id>` is the folder name, the source id and the URI prefix
  (`<id>:<anything>`): lowercase letters, digits and `-`, starting with a
  letter.
- The program is the manifest's `exec`, by convention
  `audiopi-plugin-<id>`.
- On the device the folder is `/opt/audiopi/plugins/<id>/`
  (root-owned), the program in its `bin/`.

## Lifecycle

1. Catalogue: `audiopid` reads every `plugins/*/plugin.toml` at start. A
   manifest that doesn't validate is logged and skipped. The Plugins page
   lists every valid one.
2. Install: the user presses Install. `audiopid` starts
   `audiopi-plugin-install@<id>.service` over D-Bus, which runs `install.sh`
   as root. The state is saved in `/data/config/plugins.toml`.
3. Start: `audiopid` listens on `/run/audiopi/plugins/<id>/plugin.sock`
   and starts the program with:

   | Variable | Value |
   |---|---|
   | `AUDIOPI_PLUGIN_SOCKET` | The socket to connect to |
   | `AUDIOPI_PLUGIN_DATA` | `/data/plugins/<id>`: persistent, deleted on uninstall |
   | `AUDIOPI_PLUGIN_RUN` | `/run/audiopi/plugins/<id>`: tmpfs, cleared at boot |
   | `AUDIOPI_PLUGIN_API` | audiopid's web UI and API on the loopback, e.g. `http://127.0.0.1:80` (`Host::api_url()`): for a plugin that reads the library or points something at the web UI |
   | `AUDIOPI_PLUGIN_DESKTOP` | `1` on a [desktop computer](../development/desktop-app.md), where none of its scripts ran (`Host::desktop()`); not set on a device |
   | `PIPEWIRE_PROPS` | `{ audiopi.source = "<id>" }`, so its audio is recognised |

4. Configure: the first call is always `configure` (settings, secrets,
   device name), sent again on every change. The plugin reports its status.
5. Serve: calls arrive (`browse`, `expand`, `resolve`, `control`,
   `action`…), and the plugin sends events whenever it likes.
6. Supervision: if the program exits, `audiopid` restarts it with
   backoff. It runs as its own process group: when it stops, everything it
   started is killed too. When the service stops (a restart, a shutdown),
   the program gets SIGTERM first: time to clean up quickly (turn off a
   display, say). Exiting on SIGTERM isn't counted as a crash: being
   stopped by the signal, or catching it, cleaning up and exiting with
   code 143 (128 + 15, `protocol::TERMINATED_EXIT_CODE` in the SDK).
7. Uninstall: the program is stopped and `uninstall.sh` runs as root.
   Its settings, secrets and `/data/plugins/<id>` are deleted, and its
   components leave the app's slots (also while it's turned off).

## The plugins in the repository

| Plugin | Kind | Shows |
|---|---|---|
| `plugins/soundcloud` | catalogue | A web API with no account, search, paging by id and cursor, `Playable::Hls` through the stream proxy, a fake service for tests |
| `plugins/bandcamp` | catalogue | JSON APIs over GET and POST, paging by cursor, a `text` setting, a card notice, MP3 streams as `Playable::Url`, a fake service for tests |
| `plugins/radio` | catalogue | A public API over several servers (failover), paging by offset, endless items, a file in its data folder, no settings |
| `plugins/spotify` | receiver | A wrapped program downloaded on first use, a WebSocket client, transport/seek/volume, a `secret` setting |
| `plugins/airplay` | receiver | A Debian package from `install.sh`, a generated config, metadata over UDP, cover art |
| `plugins/youtube` | receiver | A protocol spoken by the plugin itself (DIAL over SSDP/HTTP, YouTube's Lounge long poll), AudioPi's player playing its audio (the `player` permission), a code shown on its card (prototype) |
| `plugins/oled` | service | `now_playing`: follows the player whatever the source; hardware (I2C) on its own thread, health in the status and a notice, `choice` and `switch` settings, a fake for the dev stack |
| `plugins/rotary-encoder` | service | Hardware set up by the kernel: overlays loaded by its `apply.sh` with the pins chosen (the knob, its push button), input devices each read on a blocking thread that `poll`s it, the volume and play/pause through audiopid's API on the loopback (`Host::api_url`, permission `player.control`) |
| `plugins/power-led` | service | Hardware the kernel runs by itself: an overlay loaded by its `apply.sh` (the LED, with a trigger read from the device tree) that also changes the board's own LED and undoes it when turned off; the program only reports on its card whether the LED is there |
| `plugins/system-info` | service | `live`: values measured only while its page is open (`watch`), read from /proc and /sys on the blocking pool, no settings; tested against a Pi 5's files in a folder |
| `plugins/logs` | service | `pages`: a page of its own with requests and events, `watch` to follow only while it's open, a program it runs (journalctl) for each page, a group from `install.sh`, a fake for the dev stack |
| `plugins/eq` | service | `pages`: a page with sliders, requests answering its state and a `changed` event for every open page; a helper process (`pipewire -c`) started without the stream tag, a PipeWire connection of its own on a thread, its state in a file in its data folder |
| `plugins/network-shares` | service | `apply`: an `apply.sh` doing the work as root with its settings (Samba), a `folders` setting, a hook for USB drives, a program that only shows a notice |
| `plugins/bluetooth` | receiver | A system service over D-Bus, card buttons, a device list with item buttons, a `switch` and a `choice` setting, the `Disabled` status, `streams` |
| `plugins/organizer` | service | audiopid's REST API over the loopback (`Host::api_url`): reading the library and moving its files (`library.move`), a card button and a page of its own, the planning in pure functions tested without a disk, reports kept in its data folder |
| `plugins/audiodb` | service | A `secret` setting (the user's API key), background work at a web service's rate limit, the library's changes followed on audiopid's WebSocket and its artists' pictures set over the REST API on the loopback, a component on the artist page (`library.artist`) asking its program with a request, answers kept in its data folder, a fake for the dev stack |
| `plugins/ui-demo` | test | Vue components in every UI slot (`plugins/<id>/ui`), the `active` event, two components sharing state, a switch setting read by a component |
| `core/crates/ap-plugins/src/bin/echo.rs` | test | The smallest possible plugin |

## Next

To build one, follow [the tutorial](./tutorial.md). Then, depending on the plugin: [receivers](./receivers.md), [settings, actions and the view](./settings-and-view.md), [pages of its own](./pages.md), [following the player](./now-playing.md), [notifications](./notifications.md).
