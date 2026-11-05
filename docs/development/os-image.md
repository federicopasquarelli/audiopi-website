# The OS image

::: warning Planned
The `os/` overlays, packages and setup steps exist and run on a dev Pi
through `os/dev-pi-setup.sh`. The `rpi-image-gen` layers and the first image
are still to do.
:::

## Base

**Debian Trixie arm64, minimal**, built with `rpi-image-gen` from its
`trixie-minbase` layer. Not "Raspberry Pi OS Lite with things removed": the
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

What exists today, used by the dev Pi:

```
os/
├─ dev-pi-setup.sh            # makes Raspberry Pi OS Lite a dev AudioPi
├─ packages.txt               # human-readable package list
└─ layer/
   ├─ audiopi-base.d/         # system config: NetworkManager, avahi, USB mount, samba, polkit…
   ├─ audiopi-audio.d/        # MPD, PipeWire, WirePlumber as the audiopi user's services
   ├─ audiopi-app.d/          # audiopid's units, plugin install units, boot-config path unit
   └─ audiopi-dev.d/          # dev-only additions
```

Planned, for the image:

```
os/
├─ config/
│  ├─ audiopi.yaml            # release image: layers + variables
│  └─ audiopi-dev.yaml        # dev image: release + SSH, writable root, debug tools
└─ layer/
   ├─ audiopi-base.yaml       # system packages; audiopi-base.d/customize.overlay/ holds files,
   ├─ audiopi-app.yaml        #   customize* hooks run setup (units, users, permissions)
   └─ audiopi-dev.yaml
```

## Building

On an arm64 Debian host (a Pi 5 works): `rpi-image-gen` needs
`CAP_SYS_ADMIN`, so it doesn't run in a normal container.

```sh
rpi-image-gen metadata --lint os/layer/audiopi-base.yaml
rpi-image-gen build -S ./os -c ./os/config/audiopi.yaml
```

CI will use GitHub's arm64 runners with a privileged Trixie container.

## Rules

- Only what a layer lists goes in the image: no docs, man pages, compilers or
  interpreters.
- Every change to the device system is recorded in `os/`.
- Plugins' packages are installed by their own scripts, not the image.
