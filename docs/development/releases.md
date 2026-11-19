# Releases and the installer

AudioPi has no SD card image of its own. It's installed onto stock
**Raspberry Pi OS Lite (Trixie, 64-bit)** by `install.sh`, which downloads a
release from GitHub and runs the `setup.sh` inside it. Raspberry Pi OS keeps
its partitions, first boot, Raspberry Pi Imager's settings and SSH.

::: warning Not run yet
The installer, the release build and its workflow are written but haven't
run yet.
:::

Releases are published in the public repository
[audiopi-releases](https://github.com/federicopasquarelli/audiopi-releases)
(the source repository is private): the Release workflow attaches
`install.sh`, `audiopi-arm64.tar.gz` and its `.sha256` to a release of the
same tag there, with a token in the secret `RELEASES_TOKEN`. To try a build
without publishing it, `./dev.sh pi-install <user>@<host>` builds it here
and installs it on the Pi the same way (`AUDIOPI_TARBALL`).

## What goes where

AudioPi's own files are all in **`/opt/audiopi`**, so nothing Debian's
packages own is touched:

| Path | Content |
|---|---|
| `/opt/audiopi/bin/audiopid` | The daemon, with the web app inside |
| `/opt/audiopi/plugins/<id>/` | Each plugin: `plugin.toml`, its root scripts, `bin/<program>` |
| `/opt/audiopi/libexec/` | Helper scripts root runs (`plugin-script`, `usb-mount`, `apply-boot-config`) |

What the system gets: Debian packages (PipeWire, WirePlumber, MPD,
NetworkManager's helpers, polkit, avahi, ntfs-3g), the `audiopi` system
user, `/data`, config files and units in `/etc`, and `include audiopi.txt`
at the end of `/boot/firmware/config.txt`.

## Layout

```
os/
├─ setup.sh       # the setup, for install.sh and dev Pis (--dev)
├─ files/         # copied onto /: etc/ (config, units), opt/audiopi/libexec/
├─ dev/           # a dev Pi's too: audiopid from /opt/audiopi-dev
└─ packages.txt   # what setup.sh installs, and why
install.sh        # what a Pi runs: download, check, setup.sh
```

## Building a release

Push a `v*` tag: the **Release** workflow builds `audiopi-arm64.tar.gz` and
its `.sha256` and attaches them to the tag's GitHub release (or run it by
hand for an existing tag). Locally:

```sh
scripts/release.sh out/      # any PC with Docker
```

The tarball holds `audiopi/` with `setup.sh`, `VERSION` and `files/`, the
programs already in `files/opt/audiopi`.

## Installing and updating

```sh
curl -fsSL https://github.com/federicopasquarelli/audiopi-releases/releases/latest/download/install.sh | sudo bash
```

`AUDIOPI_VERSION=v0.2.0` installs another release; `AUDIOPI_REPO=owner/name`
takes releases from another repository. Running it again updates: `/data`
stays.

## Uninstalling

`sudo /opt/audiopi/uninstall.sh [--purge]`. It works from what `setup.sh`
recorded:

| Record | What |
|---|---|
| `/opt/audiopi/files.list` | Every file AudioPi put outside `/opt/audiopi` |
| `/opt/audiopi/backup/` | The files those replaced (a package's, such as `avahi-daemon.conf`), put back on uninstall or when a release no longer ships them |
| `/data/install/packages` | The packages that weren't installed before, with their dependencies (`--purge` removes the ones nothing else needs) |

## Rules

- AudioPi's programs and scripts go in `/opt/audiopi`, never `/usr`.
- Every change to the device system is recorded in `os/`; `setup.sh` stays
  idempotent, since it's also the updater, and `uninstall.sh` undoes each
  step it adds.
- Plugins' packages are installed by their own scripts.
