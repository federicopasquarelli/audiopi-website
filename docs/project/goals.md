# Design goals

## Goals

- Install on Raspberry Pi OS with one command, join Wi-Fi from a phone, and
  play.
- Run fully on a Raspberry Pi Zero 2 W (512 MB).
- Respond at once on a phone, and index a 50,000-track library in minutes
  the first time and in seconds afterwards.
- One public API for the web app, a kiosk screen, plugins, home automation
  and scripts.
- Library management built in: tag editing, MusicBrainz matching, renaming,
  and an import pipeline for new music.
- Downloads built in: Soulseek (AudioPi's own client, as a plugin) and Bandcamp
  purchases, feeding the import pipeline.
- Bluetooth in both directions: phone to AudioPi, and AudioPi to
  headphones.
- Updates by running the installer again: it replaces AudioPi's own files
  and leaves the system and `/data` as they are. Settings and state are
  written atomically, so a power cut leaves the old file or the new one.
- Themes, layouts, plugins and DSP to customize it.

## Non-goals

- Compatibility layers for other players. AudioPi has its own API and
  conventions.
- Docker on the device.
- A desktop environment. The optional kiosk UI is one full-screen web view.
- librespot.
- Audio fingerprinting.
- A 32-bit userland. AudioPi is arm64 only.

## Budgets

Measured on a Zero 2 W unless stated otherwise.

| Metric | Budget |
|---|---|
| RAM at idle (OS + PipeWire + Soloist + audiopid) | ≤ 120 MB |
| `audiopid` RSS at idle | ≤ 30 MB |
| Boot to playable | ≤ 20 s (Zero 2 W), ≤ 12 s (Pi 4/5) |
| First library scan, 50k tracks, USB 3 disk, Pi 4 | ≤ 4 min |
| Incremental scan, 50k tracks, nothing changed | ≤ 10 s |
| CPU during FLAC 44.1/16 playback | ≤ 10 % of one core (audiopid, its engine included) |
| Web app initial load (gzipped JS + CSS) | ≤ 250 KB |

Every installed plugin costs a process of about 2–4 MB, and new work is
checked against these numbers.
