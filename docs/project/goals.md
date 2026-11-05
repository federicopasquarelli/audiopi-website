# Design goals

## Goals

- **One image, ready to play.** Flash, boot, join Wi-Fi from a phone, play.
  No terminal at any point.
- **Light.** Runs fully on a Raspberry Pi Zero 2 W (512 MB).
- **Fast.** The app responds instantly on a phone; a 50,000-track library is
  indexed in minutes the first time and in seconds afterwards.
- **One API for everything.** The web app, a kiosk screen, plugins, home
  automation and scripts all use the same public API.
- **Library management built in.** Tag editing, MusicBrainz matching,
  renaming, and an import pipeline for new music.
- **Downloads built in.** Soulseek (through slsk-web's crates) and Bandcamp
  purchases, feeding the import pipeline.
- **Bluetooth both ways.** Phone → AudioPi and AudioPi → headphones.
- **Safe updates.** Atomic A/B updates with automatic rollback; a power cut
  never bricks the device.
- **Customizable.** Themes, layouts, plugins, DSP.

## Non-goals

- **No compatibility layers** for other players: its own API and
  conventions.
- **No Docker on the device.**
- **No desktop environment.** The optional kiosk UI is one full-screen web
  view.
- **No librespot.**
- **No audio fingerprinting.**
- **No 32-bit userland.** arm64 only.

## Budgets

Measured on a Zero 2 W unless stated otherwise.

| Metric | Budget |
|---|---|
| RAM at idle (OS + MPD + PipeWire + Soloist + audiopid) | ≤ 120 MB |
| `audiopid` RSS at idle | ≤ 30 MB |
| Boot to playable | ≤ 20 s (Zero 2 W), ≤ 12 s (Pi 4/5) |
| First library scan, 50k tracks, USB 3 disk, Pi 4 | ≤ 4 min |
| Incremental scan, 50k tracks, nothing changed | ≤ 10 s |
| CPU during FLAC 44.1/16 playback | ≤ 10 % of one core (audiopid + MPD) |
| Web app initial load (gzipped JS + CSS) | ≤ 250 KB |

Every installed plugin costs a process of about 2–4 MB, and new work is
checked against these numbers.
