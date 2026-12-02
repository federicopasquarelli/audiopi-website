# Hardware

## Boards

| Board | RAM | Support | Notes |
|---|---|---|---|
| Raspberry Pi 5 | 2–16 GB | Full | Main development board |
| Raspberry Pi 4 | 1–8 GB | Full | |
| Raspberry Pi 3B+ | 1 GB | Full | |
| Raspberry Pi Zero 2 W | 512 MB | Full | Sets the resource budgets. The kiosk screen UI won't be offered on it |

Every board runs the same arm64 release, on Raspberry Pi OS Lite
(64-bit).

::: details The original Zero and Zero W
`./dev.sh deploy` can also build for ARMv6 when a dev Pi runs 32-bit
Raspberry Pi OS, so the original Zero / Zero W can run `audiopid` for
development. Those boards aren't supported: no release, no budgets, and no
Spotify (Soloist has no ARMv6 build).
:::

## Budgets

AudioPi is held to these numbers, measured on a Zero 2 W unless stated
otherwise. CI will fail a release that exceeds them once the hardware runner
exists.

| Metric | Budget |
|---|---|
| RAM at idle (OS + PipeWire + Soloist + audiopid) | ≤ 120 MB |
| `audiopid` RSS at idle | ≤ 30 MB |
| Boot to playable (power on → API answers) | ≤ 20 s (Zero 2 W), ≤ 12 s (Pi 4/5) |
| First library scan, 50k tracks, USB 3 disk, Pi 4 | ≤ 4 min |
| Incremental scan, 50k tracks, nothing changed | ≤ 10 s |
| CPU during FLAC 44.1/16 playback | ≤ 10 % of one core (audiopid, its engine included) |
| Web app initial load (gzipped JS + CSS) | ≤ 250 KB |

## Audio outputs

Sound goes out through one of:

| Output | `audio.output` | Notes |
|---|---|---|
| Built-in audio | `builtin` | The headphone jack (where the board has one) and HDMI |
| USB DAC | `usb` | Any class-compliant USB audio device |
| I²S DAC HAT | `hat:<name>` | Picked from the list of supported HATs; its device-tree overlay is written to the boot configuration |

`GET /api/v1/audio/outputs` lists every supported HAT, by maker (for example
`hat:allo-boss`, the Allo Boss DAC). Choosing a HAT needs a reboot. See
[Audio output](./audio-output.md).

## Storage

- SD card: the system and `/data` (settings, the library index, caches).
  Music can live in `/data/music` too.
- USB drives: ext4, exFAT, FAT32 and NTFS, mounted at `/media/<label>`.
  Bus-powered hard drives may need a powered hub on the smaller boards.
  See [USB drives](./usb-drives.md).
- Music on another computer's shares (SMB/NFS) as a library folder <Badge text="planned" type="warning" />.
  Sharing the Pi's own folders with computers is the Network shares
  plugin's job (see [USB drives](./usb-drives.md)).

## Bluetooth and Wi-Fi

All supported boards have Wi-Fi and Bluetooth. On the Zero 2 W and 3B+ they
share one radio, so streaming over Bluetooth while also streaming over Wi-Fi
can stutter; a wired network or a USB Bluetooth adapter helps there.
