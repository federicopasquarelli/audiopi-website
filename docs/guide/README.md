# What is AudioPi?

AudioPi is a Linux distribution for the Raspberry Pi that turns the board into
a **network music player**. You flash it, set it up from a phone, and play:
your own music library, Spotify Connect, AirPlay, Bluetooth, SoundCloud and
Bandcamp,
all controlled from a web app that works on phones and desktops.

It is built around one small Rust daemon, `audiopid`. It serves a REST +
WebSocket API and the web app, drives MPD for playback, and supervises the
plugins that bring in other sources. The system underneath is a minimal
Debian Trixie arm64 image.

::: warning In development
Most of the core player, first-boot setup and the receivers (Spotify,
AirPlay, Bluetooth) work and run on a Raspberry Pi with Raspberry Pi OS. The
AudioPi **image** isn't built yet: today a stock Raspberry Pi OS Lite is made
into a development AudioPi (see [Installation](./installation.md)). The
[roadmap](../project/roadmap.md) says what is finished and what is left.
:::

## What it does

| | |
|---|---|
| **Your library** | A fast, parallel, incremental scanner and a SQLite index. Albums, artists, genres and folders, cover art, recently added and played, search. [Library →](./library.md) |
| **One queue** | Play, Shuffle, Play next and Add to queue on anything. One queue mixes sources, shuffle shows the real play order, Undo restores a replaced queue. [Playback →](./playback.md) |
| **Receivers** | Spotify Connect (Spotify's own Soloist client), AirPlay and Bluetooth. A receiver that starts playing takes the output, and AudioPi shows and controls it. [Spotify →](./spotify.md) |
| **Services** | SoundCloud's charts, artists, playlists and search, and Bandcamp's discover, genres, artists, albums, search and your collection, with no account. Internet radio from around the world, by country, genre and language. [SoundCloud →](./soundcloud.md) · [Bandcamp →](./bandcamp.md) · [Radio →](./radio.md) |
| **Playlists** | Of items from any source, kept with what each source said about them. [Playlists →](./playlists.md) |
| **Tags** | Edit a track's or an album's tags from the album page, written safely. [Tags →](./tags.md) |
| **Setup from a phone** | No network? A hotspot with a captive portal opens, and the phone shows the setup wizard. [First boot →](./first-boot.md) |
| **Audio** | Built-in, USB DAC or I²S HAT; the sample rate follows each track, or is fixed; mono. [Audio output →](./audio-output.md) |
| **USB drives** | Mounted, usable as library folders, shared over SMB. [USB drives →](./usb-drives.md) |

## What makes it different

- **Light.** Fully supported on a Raspberry Pi Zero 2 W with 512 MB of RAM.
  `audiopid` is held to ≤ 30 MB at idle and the web app to ≤ 250 KB gzipped.
- **One API for everything.** The web app uses only the public API: anything
  it can do, a script can do. See the [API](../api/README.md).
- **Its own conventions.** AudioPi doesn't emulate another player's API,
  plugin format or paths.
- **Sources are plugins.** The core knows nothing about any one source. A new
  source is a [plugin](../plugins/README.md), with no change to the core or
  the web app.
- **No GPL in the daemon.** GPL programs (MPD, BlueZ, shairport-sync) run as
  separate processes. AudioPi's own code is MIT OR Apache-2.0.
- **Works offline.** The web app is served by the device: no CDNs, web fonts
  or analytics.

## Where to go next

- **Setting one up?** [Hardware](./hardware.md) → [Installation](./installation.md) → [First boot](./first-boot.md).
- **Curious how it works?** Start with the [concepts](../concepts/README.md).
- **Writing a client or an integration?** The [API quickstart](../api/quickstart.md).
- **Adding a source?** The [plugin tutorial](../plugins/tutorial.md).
- **Hacking on AudioPi itself?** [Development](../development/README.md).
