# What is AudioPi?

AudioPi turns a Raspberry Pi into a network music player. You install it on
Raspberry Pi OS with one command, set it up from a phone, and play your own
music library, Spotify Connect, AirPlay, Bluetooth, SoundCloud and Bandcamp
from a web app that works on phones and desktops.

At its centre is one small Rust daemon, `audiopid`. It serves a REST +
WebSocket API and the web app, plays the audio with its own engine, and supervises the
plugins that bring in other sources. Underneath is stock Raspberry Pi OS Lite
(Trixie, 64-bit).

::: warning In development
Most of the core player, first-boot setup and the receivers (Spotify,
AirPlay, Bluetooth) work on a Raspberry Pi with Raspberry Pi OS. No release
has been published yet, so for now a stock Raspberry Pi OS Lite is turned
into a development AudioPi (see [Installation](./installation.md)). The
[roadmap](../project/roadmap.md) lists what is finished and what is left.
:::

## What it does

| | |
|---|---|
| Your library | A parallel, incremental scanner and a SQLite index. Albums, artists, genres and folders, cover art, recently added and played, search. [Library](./library.md) |
| One queue | Play, Shuffle, Play next and Add to queue on anything. One queue mixes sources, shuffle shows the real play order, and Undo restores a replaced queue. [Playback](./playback.md) |
| Receivers | Spotify Connect (Spotify's own Soloist client), AirPlay, Bluetooth and casting from the YouTube apps. A receiver that starts playing takes the output, and AudioPi shows and controls it. [Spotify](./spotify.md) · [YouTube](./youtube.md) |
| Services | SoundCloud's charts, artists, playlists and search; Bandcamp's discover, genres, artists, albums, search and your collection, with no account; internet radio by country, genre and language. [SoundCloud](./soundcloud.md) · [Bandcamp](./bandcamp.md) · [Radio](./radio.md) |
| Media servers | A Jellyfin server's artists, albums, playlists and favourites, streamed as they are, with plays reported back. [Jellyfin](./jellyfin.md) |
| Playlists | Items from any source, stored with what each source said about them. [Playlists](./playlists.md) |
| Tags | Edit a track's or an album's tags from the album page. [Tags](./tags.md) |
| Downloads | A Soulseek client: search, download, share. [Soulseek](./soulseek.md) |
| Setup from a phone | With no network, AudioPi opens a hotspot with a captive portal and the phone shows the setup wizard. [First boot](./first-boot.md) |
| Audio | Built-in, USB DAC or I²S HAT. The sample rate follows each track or stays fixed; mono is an option. [Audio output](./audio-output.md) |
| USB drives | Mounted, usable as library folders, shared over SMB. [USB drives](./usb-drives.md) |

## Design choices

- It is fully supported on a Raspberry Pi Zero 2 W with 512 MB of RAM.
  `audiopid` is held to 30 MB or less at idle, and the web app to 250 KB
  gzipped.
- The web app uses only the public API, so a script can do anything the app
  does. See the [API](../api/README.md).
- AudioPi has its own API, plugin format and paths, not another player's.
- The core knows nothing about any one source. A new source is a
  [plugin](../plugins/README.md) and needs no change to the core or the web
  app.
- GPL programs (BlueZ, shairport-sync, ffmpeg if you install it) run as separate processes, so the
  daemon links no GPL code. AudioPi's own code is MIT OR Apache-2.0.
- The device serves the web app itself, with no CDNs, web fonts or
  analytics, so it works offline.

## Where to go next

- To set one up, read [Hardware](./hardware.md), then
  [Installation](./installation.md) and [First boot](./first-boot.md).
- For how it works inside, start with the [concepts](../concepts/README.md).
- For a client or an integration, see the [API quickstart](../api/quickstart.md).
- To add a source, follow the [plugin tutorial](../plugins/tutorial.md).
- To work on AudioPi itself, see [Development](../development/README.md).
