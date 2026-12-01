# Testing

Use the lowest layer that proves a change:

| Change | Verify with |
|---|---|
| Logic in a crate | `cargo test` with fakes: a fake engine and the real one with a null output, fake Soloist WebSocket, fake shairport-sync, fake NetworkManager / BlueZ backends, a fake SoundCloud, a fake Bandcamp, a fake Jellyfin |
| API or UI | `./dev.sh run`, then `./dev.sh shots`; check both the phone and desktop layouts |
| systemd units, `os/setup.sh`, updates | A Pi with stock Raspberry Pi OS Lite (`./dev.sh pi-setup`) |
| Audio, Bluetooth, DAC, Wi-Fi, USB, performance | A real Pi: a Pi 5 for function, the Zero 2 W for budgets |

## Layers

| Layer | Where | Covers |
|---|---|---|
| 1. Unit / integration | `cargo test` in Docker | Logic against fakes |
| 2. Dev stack | `./dev.sh run` | `audiopid` with its engine into a PipeWire of the stack's own, simulated hardware, the real web app |
| 3. Install | A Pi with stock Raspberry Pi OS Lite | `setup.sh`, units, updating by running it again |
| 4. Hardware | Pi 5 + DAC, Zero 2 W, Pi 3B+ | Audio, DAC detection, Bluetooth, the hotspot, USB hotplug, power loss |
| 5. Audio and performance | On hardware | Bit-perfect checks, gapless, scan benchmarks on a generated 50k-file library, RAM/boot/CPU budgets |
| 6. UI end to end | Playwright in Docker <Badge text="planned" type="warning" /> | Wizard, search → play, tag edit; light/dark, phone width |

## Before a change is done

`./dev.sh check` passes (fmt, clippy with `-D warnings`, tests, ESLint,
typecheck, build), `docs/api/*.md` and DESIGN.md match the code, and anything
on the device is in `os/`.

## CI

GitHub Actions runs the same checks as `./dev.sh check` on every pull
request (Rust in the image from `docker/dev/rust.Dockerfile`) and fails if
`openapi.json` or `schema.d.ts` aren't up to date. Planned: license checks,
a release built on every pull request, and a Pi as a self-hosted runner
for budget checks.
