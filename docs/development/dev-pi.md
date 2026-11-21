# A dev Pi

A stock Raspberry Pi OS Lite (Trixie, arm64) is made into a dev AudioPi
by `os/setup.sh --dev`, the same setup a release runs
([Releases and the installer](./releases.md)).

```sh
./dev.sh pi-setup <user>@<host>    # once per Pi; asks for the sudo password.
                                   # os/setup.sh --dev: packages, files, units, /data,
                                   # plugin manifests and scripts
./dev.sh deploy <user>@<host>      # cross-build a release (web app embedded),
                                   # copy audiopid + plugins to /opt/audiopi-dev, restart
./dev.sh pi-logs <user>@<host>     # follow audiopid's log
./dev.sh pi-ethernet <user>@<host> ignore|count
```

## How it differs from a release install

- As on a release install, `audiopid` and the audio stack (PipeWire, WirePlumber, MPD)
  run as the `audiopi` system user. The SSH user is in the `audiopi-dev`
  group, so it can deploy to `/opt/audiopi-dev` and restart `audiopid`
  without sudo. Put music in `/data/music` or on a USB drive: `audiopi` can't
  read your home folder.
- A systemd drop-in makes `audiopid` able to ignore Ethernet:
  `pi-ethernet … ignore` sets `AUDIOPI_NET_IGNORE_ETHERNET=1`, so the cable
  doesn't count as online and the setup hotspot can be tested while SSH
  stays up. `count` behaves like a real device.
- Re-run the Wi-Fi setup with `nmcli connection delete <ssid>` (no sudo: the
  `audiopi-dev` group may).
- The Network shares plugin shares folders over SMB: install it from the
  Plugins page and set its password there.

## Where things are

| | |
|---|---|
| `/opt/audiopi-dev/` | `audiopid` and `plugins/`, written by `deploy` (as `.new`, then renamed) |
| `/opt/audiopi-dev/env` | Environment for the dev unit |
| `/opt/audiopi/plugins/` | Manifests and install scripts, root-owned, written only by `pi-setup` |
| `/data` | Config, state, the library index, plugins' data |
| `audiopid.service` | The system service |
| `pipewire`, `wireplumber`, `audiopi-mpd` | The user's services (`systemctl --user`, linger on) |

After a manifest or script change, run `pi-setup` again; `deploy` warns when
they differ.

## Builds

`deploy` builds for arm64 against the Pi's glibc. When the Pi runs 32-bit
Raspberry Pi OS (a Zero W), it builds for ARMv6
(`arm-unknown-linux-gnueabihf`, against a Raspbian sysroot in the dev Docker
image). That build is for development only; the Zero W isn't a supported
board.

## Recording changes in `os/`

Every change to the device system goes in `os/`. Packages and setup
steps in `os/setup.sh` (and `os/packages.txt`), config files in `os/files`.
What only one plugin needs goes in its `install.sh` / `uninstall.sh`.
Nothing done by hand on a Pi counts until it's there.

## Logs

There's no persistent journal: each boot's log is lost at the next reboot.
Read it before rebooting:

```sh
journalctl -u audiopid -b --no-pager -o short-precise
```
