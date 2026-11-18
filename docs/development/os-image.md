# The OS image

::: warning Not built yet
The layers, configs, first-boot steps and build workflow are written, but no
image has been built or booted yet. The dev Pi (`os/dev-pi-setup.sh`) uses
the same overlays on Raspberry Pi OS.
:::

## Base

**Debian Trixie arm64, minimal**, built with `rpi-image-gen` from its own
small layers (Debian base without recommends, docs or man pages, Raspberry Pi
firmware and kernel, systemd, NetworkManager). Not "Raspberry Pi OS Lite with things removed": the
image starts nearly empty and contains only what AudioPi's layers list.

Why Debian:

- Spotify's Soloist is built and tested for Trixie-based Raspberry Pi OS
  (glibc), which rules out musl-based systems.
- Raspberry Pi firmware, kernels, DAC overlays and Wi-Fi/Bluetooth firmware
  come ready-made.
- PipeWire, BlueZ, MPD and NetworkManager don't have to be built by AudioPi.

Buildroot is a possible later step: AudioPi's own code is Rust binaries, so
changing the base later only means rebuilding the system packages.

## Layout

```
os/
├─ config/
│  ├─ audiopi.yaml            # release image
│  └─ audiopi-dev.yaml        # dev image: + SSH, audiopid from /opt/audiopi-dev
├─ layer/
│  ├─ audiopi-base.yaml       # system packages, the audiopi user, first-boot units
│  ├─ audiopi-base.d/         # its files: NetworkManager, avahi, USB mount, polkit…
│  ├─ audiopi-audio.yaml      # PipeWire, WirePlumber, MPD as the audiopi user's services
│  ├─ audiopi-app.yaml        # audiopid and the plugins
│  └─ audiopi-dev.yaml        # dev-only additions
├─ dev-pi-setup.sh            # the same overlays on Raspberry Pi OS Lite
└─ packages.txt               # human-readable package list
```

One image runs on every supported board (Pi 3B+, 4, 5, Zero 2 W): the generic
64-bit kernel and every board's firmware. The card has a boot partition and a
system partition; the data partition (`/data`) is made on first boot in the
rest of the card.

## Building

Usually on GitHub: **Actions → Image → Run workflow** (or push a `v*` tag).
It builds the binaries on an x86 runner, then the release and dev images on
an arm64 runner, and leaves `audiopi-<version>.img.xz` and
`audiopi-dev-<version>.img.xz` as the run's artifacts.

By hand, in the same steps:

```sh
scripts/image.sh stage /tmp/stage                       # any PC with Docker
scripts/image.sh build /tmp/stage release out/          # an arm64 Debian/Ubuntu host, e.g. a Pi 5
```

## Flashing with Raspberry Pi Imager

Without any settings the image logs in as **`pi`**, password **`audiopi`**
(with sudo), on a screen and keyboard; the dev image also over SSH
(`ssh pi@audiopi.local`). Every card has that same password: set your own
in Imager, or change it with `passwd`.

1. Next to the downloaded image, run `scripts/image.sh manifest audiopi-<version>.img.xz`.
2. Open the `.rpi-imager-manifest` it writes in Raspberry Pi Imager 2.x
   (double-click it, or **App Options → Content Repository → Use custom
   file**). Picking the `.img.xz` with **Use custom** instead works, but
   without the settings screen.
3. Pick AudioPi, then set the user name and password, the Wi-Fi network,
   SSH (optional) and the time zone (all optional: without a user, the
   default login stays), and write the card.

On first boot AudioPi applies them once and deletes the file Imager wrote
(it holds the Wi-Fi password): the user becomes the login for SSH and the
console (with sudo), the Wi-Fi network is saved, so the setup hotspot
doesn't open. Without Wi-Fi set, the hotspot works as usual.

## Developing on a flashed Pi

Flash the dev image. Then, as on a dev Pi:

```sh
./dev.sh deploy <user>@<hostname>.local
```

The dev image runs audiopid from `/opt/audiopi-dev`, which the Imager user
may write, and lets it restart audiopid without sudo. Unlike a dev Pi,
audiopid runs as `audiopi`, and the plugins' manifests and root scripts are
the image's: a change to them needs a new image (`pi-setup` is for Raspberry
Pi OS).

## Rules

- Only what a layer lists goes in the image: no docs, man pages, compilers or
  interpreters.
- Every change to the device system is recorded in `os/`.
- Plugins' packages are installed by their own scripts, not the image.
