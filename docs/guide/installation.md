# Installation

::: warning The image isn't released yet
The AudioPi image (built with `rpi-image-gen`, Debian Trixie arm64) is still
to come. Until then, a stock **Raspberry Pi OS Lite (Trixie, arm64)** is made
into a development AudioPi with one command. This page covers both.
:::

## Today: a dev AudioPi on Raspberry Pi OS

You need a PC with Docker (Linux or macOS) and the AudioPi repository.
Nothing else is installed on the PC: every toolchain runs in a container.

1. **Flash Raspberry Pi OS Lite (64-bit, Trixie)** with Raspberry Pi Imager.
   In its settings, set a user name and password, enable SSH, and set the
   Wi-Fi if you like.
2. **Boot the Pi** and check you can reach it: `ssh <user>@<host>.local`.
3. **Turn it into a dev AudioPi** (once per Pi; it asks for the sudo
   password):

   ```sh
   ./dev.sh pi-setup <user>@<host>
   ```

   This applies `os/`: the packages, the configuration overlays, the systemd
   units and `/data`. It also installs the plugins' manifests and scripts.

4. **Build and deploy `audiopid`** (cross-built for arm64 with the web app
   embedded, copied to `/opt/audiopi-dev`, restarted):

   ```sh
   ./dev.sh deploy <user>@<host>
   ```

5. Open `http://<host>.local` on a phone or PC. The [setup wizard](./first-boot.md)
   starts.

Follow the log with `./dev.sh pi-logs <user>@<host>`.

::: tip How a dev Pi differs from the image
On a dev Pi, as on the image, `audiopid` and the audio stack run as the
`audiopi` system user, so put music in `/data/music` or on a USB drive, not in
your home folder. `./dev.sh pi-ethernet <user>@<host> ignore` makes the cable not
count as online, so the setup hotspot can be tested while SSH stays up.
More in [Development → Dev Pi](../development/dev-pi.md).
:::

## Planned: the AudioPi image

1. Download the image and flash it with Raspberry Pi Imager or `bmaptool`.
2. Optionally put an `audiopi.toml` on the boot partition to
   [preseed](./first-boot.md#preseed) the name, Wi-Fi and output.
3. Power on. With no network, AudioPi opens its setup hotspot and the phone
   shows the wizard. No terminal is needed at any point.

The image will have a read-only root with A/B slots and atomic updates
(RAUC) that roll back by themselves if the new system doesn't come up.
