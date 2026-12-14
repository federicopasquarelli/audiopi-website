# Roadmap

AudioPi is in development. Work didn't follow the phase order: most of
Phases 1 to 3 were built on a Raspberry Pi running Raspberry Pi OS, which
became the way to install it. Some Phase 0 items are deferred on purpose.

## Phases

| Phase | Scope | Done when |
|---|---|---|
| 0. Foundations | Docker toolchain, Rust workspace, `ap-api` + `ap-events`, `ap-config`, `apctl`, the installer and releases | An install on Raspberry Pi OS runs on the Pi 5 and `apctl` gets `hello` |
| 1. Core player | Source contract and registry, the library, the queue, the audio engine, output selection, radio, the first UI | The local library plays on the Pi 5 and Zero 2 W within budgets |
| 2. First boot | Hotspot + captive portal, wizard, DAC detection, USB automount, SMB/NFS, preseed | A fresh install is set up from a phone with no terminal |
| 3. Receivers | Spotify (Soloist), AirPlay, Bluetooth both ways, UPnP renderer, hand-over | All wireless sources work and hand over cleanly |
| 4. Library management | Tag editor, undo journal, import pipeline with an Inbox folder | Tags edited and imports land without a rescan |
| 5. Soulseek | A Soulseek client as a plugin, downloads → import | Search → download → tagged album in the library |
| 6. Services | Plugin protocol + SDK, SoundCloud, Bandcamp, OpenSubsonic, Jellyfin, UPnP servers, podcasts, scrobbling | SoundCloud and Bandcamp usable from the app |
| 7. Polish | Line in, S/PDIF, CD, kiosk UI, themes, DSP, updates from Settings, MQTT / Home Assistant, multiroom (Snapcast), Squeezelite | 1.0 |

## Progress

| Phase | Done | Left |
|---|---|---|
| 0 | Docker toolchain, Rust workspace, REST + WebSocket with the generated OpenAPI spec, event bus, settings, `apctl`, CI | A first release and a run of the installer, `cargo deny` |
| 1 | Source contract and registry with `local`; one queue mixing sources with shuffle, repeat, undo and persistence; MPD, replaced by AudioPi's own engine in December 2026; the parallel incremental scanner and index; covers; play history; the web app (home, library, album/artist/genre/folder pages, the source browser, Now playing with cover colours, queue, Media Session, settings, in eight languages); playlists of any source; playback resume, fade, crossfade and ReplayGain; internet radio as a plugin; notifications | Smart playlists, M3U/XSPF, file watching, the Zero 2 W budget check |
| 2 | Hotspot, captive portal and Wi-Fi join; the setup wizard; audio output with the boot configuration and reboot; sample rate and mono; USB automount and SMB share (in `os/`) | HAT EEPROM detection, SMB/NFS shares, preseed, drives in the app, tests on a real device |
| 3 | Spotify, AirPlay and Bluetooth (receiving, and sending in development) as plugins; the plugin system; the audio switch; one shared volume. Spotify, AirPlay and Bluetooth tried on a Pi 4 with real devices | The Spotify expiry warning in the app, AirPlay next/previous/volume, AirPlay 2, Bluetooth sending on a Pi, UPnP renderer |
| 4–5 | Tag editing, written safely and indexed at once; artists' biographies and pictures from TheAudioDB, as a plugin | In-place FLAC/AIFF saves, undo, cover art, patterns, MusicBrainz, the import pipeline, Soulseek |
| 6 | Search in the contract and the Search page; library search (FTS5); the stream proxy for HLS; SoundCloud; Bandcamp | SoundCloud on a Pi and with an account, Bandcamp on a Pi and its purchases, OpenSubsonic, Jellyfin, UPnP servers, podcasts, scrobbling |
| 7 | – | Everything |

## Sources by phase

| Phase | Sources |
|---|---|
| 1 | Local files (internal, USB), internet radio |
| 2 | SMB/NFS shares |
| 3 | Spotify Connect, AirPlay, Bluetooth, UPnP/OpenHome renderer (which brings TIDAL and Qobuz from control apps) |
| 4 | Watched Inbox folder |
| 5 | Soulseek downloads |
| 6 | SoundCloud, Bandcamp, OpenSubsonic, Jellyfin, UPnP servers, podcasts, scrobbling |
| 7 | Line in, S/PDIF in, USB interfaces, CD playback and ripping, Snapcast, Squeezelite, vinyl recording |
| Later / partner | TIDAL Connect, Qobuz Connect, Plex, Roon Bridge |
| Plugins only | Deezer, YouTube Music, Audiobookshelf, FM/DAB+ |

## Out of scope

| | Why |
|---|---|
| HDMI audio input, ARC/eARC | Not supported by Pi hardware; use S/PDIF in |
| Google Cast receiver | No legitimate open implementation |
| Amazon Music, Mixcloud | No usable third-party playback |
| librespot | Spotify uses its official Soloist client |
| Audio fingerprinting | Rejected for binary size; matching uses tags, names and durations |
| A desktop environment, Docker on the device | Too heavy for the device |
