# Installation

AudioPi runs on Raspberry Pi OS Lite (Trixie, 64-bit). Raspberry Pi OS
stays as it is; AudioPi keeps its own programs in `/opt/audiopi` and its
data in `/data`. There are two ways to get it:

- [With Raspberry Pi Imager](#with-raspberry-pi-imager): Imager writes an
  SD card with AudioPi already on it, and your settings (Wi-Fi, host name,
  user). You never log in to the Pi.
- [On a running Pi](#install): start Raspberry Pi OS Lite, log in and run
  one command.

::: warning Only test versions so far
Until the first full release, the addresses with `files-latest` below don't
work. The notes of each test version on the
[releases page](https://github.com/federicopasquarelli/audiopi-releases/releases)
have its own address for Imager and its own install command.
:::

## With Raspberry Pi Imager

You need [Raspberry Pi Imager](https://www.raspberrypi.com/software/) 2.x.

1. In Imager, open **App Options** → **Content Repository** → **Use custom
   URL** and enter:

   ```
   https://raw.githubusercontent.com/federicopasquarelli/audiopi-releases/files-latest/audiopi.rpi-imager-manifest
   ```

   The OS list now has one entry, **AudioPi**: Raspberry Pi OS Lite (64-bit)
   with AudioPi installed. Imager downloads it by itself.
2. Pick your Pi, **AudioPi** and the SD card. In the settings Imager offers,
   set:
   - the host name (the Pi is then at `http://<host name>.local`),
   - a user name and password (for SSH and the console, not the web app),
   - your Wi-Fi network and its country, or nothing (below),
   - the time zone and keyboard layout,
   - SSH, if you'd like to log in (it can also be turned on later, in
     **Settings → Developer**).

   Imager remembers these for the next card.
3. Write the card, put it in the Pi and start it. The first start takes a
   minute or two longer: Raspberry Pi OS grows its partition to the card and
   applies your settings.
4. Open the [setup wizard](./first-boot.md):
   - **With Wi-Fi set in Imager**, the Pi joins your network: open
     `http://<host name>.local` on a phone or PC on the same network.
   - **Without**, AudioPi opens its own Wi-Fi network, `AudioPi-Setup-XXXX`:
     join it with your phone and the wizard opens (it asks for your Wi-Fi
     there).

If Imager says *Verifying write failed*, the card or the card reader
returned different data from what was written: try another reader, USB
port or card.

## Install

1. Flash Raspberry Pi OS Lite (64-bit, Trixie) with Raspberry Pi Imager.
   In its settings, set a user name and password, enable SSH, and set the
   Wi-Fi if you like.
2. Boot the Pi and log in (`ssh <user>@<host>.local`, or a screen and
   keyboard).
3. Install AudioPi:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/federicopasquarelli/audiopi-releases/files-latest/install.sh | sudo bash
   ```

4. Open `http://<host>.local` on a phone or PC. The [setup wizard](./first-boot.md)
   starts.

To update, run the same command again. Your settings, library and plugins
stay.

## Moving to an SSD

A Pi running AudioPi from its SD card can write a new AudioPi onto an SSD
plugged into it (USB, or NVMe on a Pi 5), so you don't need to take the
SSD out to write it on a PC. The SSD starts fresh: nothing on the card is
copied, and everything on the SSD is erased.

1. Copy the image (`audiopi-arm64.img.xz` from a release) onto the Pi, for
   example with `scp audiopi-arm64.img.xz <user>@<host>.local:/var/tmp/`.
2. Log in to the Pi and run:

   ```sh
   sudo /opt/audiopi/flash-ssd.sh /var/tmp/audiopi-arm64.img.xz
   ```

3. Answer its questions: which disk, the new user name and password, the
   host name, and whether the SSD joins the Pi's current Wi-Fi network
   (if not, AudioPi's setup hotspot opens on its first start). SSH is on,
   with that user and password. Type `ERASE` to write it. The script reads
   the SSD back to check it.
4. On a Pi 4 or Pi 5 it offers to start from the SSD first from now on,
   keeping the SD card as a fallback. Otherwise, or if you say no, take the
   card out.
5. Turn the Pi off (`sudo poweroff`) and on again. The first start takes a
   few minutes; then `ssh <user>@<host>.local` and `http://<host>.local`
   work, and the [setup wizard](./first-boot.md) starts. You can delete the
   image from the card.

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
