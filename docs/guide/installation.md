# Installation

AudioPi is installed onto Raspberry Pi OS Lite (Trixie, 64-bit) with one
command. Raspberry Pi OS stays as it is; AudioPi keeps its own programs in
`/opt/audiopi` and its data in `/data`.

::: warning No release yet
The installer is written, but no release has been published yet. Until
then, use a [dev AudioPi](#a-dev-audiopi) below.
:::

## Install

1. Flash Raspberry Pi OS Lite (64-bit, Trixie) with Raspberry Pi Imager.
   In its settings, set a user name and password, enable SSH, and set the
   Wi-Fi if you like.
2. Boot the Pi and log in (`ssh <user>@<host>.local`, or a screen and
   keyboard).
3. Install AudioPi:

   ```sh
   curl -fsSL https://github.com/federicopasquarelli/audiopi-releases/releases/latest/download/install.sh | sudo bash
   ```

4. Open `http://<host>.local` on a phone or PC. The [setup wizard](./first-boot.md)
   starts.

To update, run the same command again. Your settings, library and plugins
stay.

## Turning the Pi off

On a Pi 4 or Pi 5, the installer changes one setting of the Pi's bootloader
(`POWER_OFF_ON_HALT=1` in its EEPROM, from the next reboot). After you shut
AudioPi down, the Pi then turns everything off: an LED, a display or a HAT
on its pins goes dark, and it draws almost no power. To turn a Pi 5 back
on, press its power button. A Pi 4 has none: unplug its power and plug it
in again.

A Pi 5's light still turns red while it's off: that's the Pi's own, and it
can't be turned off.

## Uninstall

```sh
sudo /opt/audiopi/uninstall.sh           # keeps /data: settings, library, plugins' data
sudo /opt/audiopi/uninstall.sh --purge   # deletes /data too, and the packages AudioPi added
```

It uninstalls the plugins first (BlueZ, shairport-sync, Samba…), puts your
saved Wi-Fi networks back where Raspberry Pi OS keeps them, removes
AudioPi's files and restores the ones it had replaced, and the bootloader's
setting as it was. `--purge` asks before
deleting `/data`, which may hold music you copied in. Reboot afterwards.

## A dev AudioPi

You need a PC with Docker (Linux or macOS) and the AudioPi repository.
Nothing else is installed on the PC: every toolchain runs in a container.

1. Flash and boot Raspberry Pi OS Lite as above.
2. Turn it into a dev AudioPi (once per Pi; it asks for the sudo
   password):

   ```sh
   ./dev.sh pi-setup <user>@<host>
   ```

   This runs the same setup as the installer (`os/setup.sh --dev`): the
   packages, the configuration files, the systemd units and `/data`, plus
   the plugins' manifests and scripts.

3. Build and deploy `audiopid` (cross-built for arm64 with the web app
   embedded, copied to `/opt/audiopi-dev`, restarted):

   ```sh
   ./dev.sh deploy <user>@<host>
   ```

Follow the log with `./dev.sh pi-logs <user>@<host>`.

::: tip On a dev Pi
As on an install, `audiopid` and the audio stack run as the `audiopi` system
user, so put music in `/data/music` or on a USB drive, not in your home
folder. `./dev.sh pi-ethernet <user>@<host> ignore` makes the cable not
count as online, so the setup hotspot can be tested while SSH stays up.
More in [Development → Dev Pi](../development/dev-pi.md).
:::
