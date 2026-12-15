# Releases and the installer

AudioPi is installed onto stock Raspberry Pi OS Lite (Trixie, 64-bit) by
`install.sh`, which downloads a release from GitHub and runs the `setup.sh`
inside it, either on a running Pi or, for the SD card image, into Raspberry
Pi's image at build time. Raspberry Pi OS keeps its partitions, first boot,
Raspberry Pi Imager's settings and SSH.

::: warning Not installed yet
The Release workflow has run: it published the first pre-release,
`v0.1.0-beta.1`, in December 2026. No one has installed it yet, either on
a Pi or by flashing its SD card image.
:::

Releases are published in the public repository
[audiopi-releases](https://github.com/federicopasquarelli/audiopi-releases)
(the source repository is private): the Release workflow attaches
`install.sh`, `audiopi-arm64.tar.gz` and its `.sha256`, the SD card image
`audiopi-arm64.img.xz`, `audiopi.rpi-imager-manifest`, `audiopi-icon.png`,
and [AudioPi for Linux desktops](./desktop-app.md)
(`audiopi-desktop-linux-x86_64.tar.gz`) to a release of the same tag there, with a token in the secret
`RELEASES_TOKEN`. To try a build without publishing it,
`./dev.sh pi-install <user>@<host>` builds it here and installs it on the
Pi the same way (`AUDIOPI_TARBALL`), and `./dev.sh image` builds the SD card
image and a manifest pointing Imager at it.
`./dev.sh pi-flash-ssd <user>@<host> [image]` copies that image to a Pi
running AudioPi from its SD card and writes it onto the Pi's SSD with
`/opt/audiopi/flash-ssd.sh` (see [Moving to an SSD](../guide/installation.md#moving-to-an-ssd)).

## What goes where

AudioPi's own files are all in `/opt/audiopi`, so nothing Debian's
packages own is touched:

| Path | Content |
|---|---|
| `/opt/audiopi/bin/audiopid` | The daemon, with the web app inside |
| `/opt/audiopi/plugins/<id>/` | Each plugin: `plugin.toml`, its root scripts, `bin/<program>` |
| `/opt/audiopi/libexec/` | Helper scripts root runs (`plugin-script`, `usb-mount`, `apply-boot-config`) |

The system gets Debian packages (PipeWire, WirePlumber, libopus,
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
scripts/image.sh             # the SD card image (image-build.sh in a container)
scripts/imager-manifest.py   # the Raspberry Pi Imager OS list for it
```

## Building a release

Push a `v*` tag and the Release workflow builds everything above and
attaches it to the tag's GitHub release (or run it by hand for an existing
tag). The desktop package is built first, by a job of its own
(`desktop/package.sh`); then one job builds the tarball and the SD card
image and publishes them all together.

A tag with a hyphen (`v0.1.0-beta.1`) is published as a **pre-release**: a
test version that's never GitHub's latest release. That way the standard
install command, which downloads `releases/latest`, never installs it. Its
release notes give the command that does (see below). Tags without a hyphen
are full releases.

Locally:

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
stays. While there are only pre-releases, `releases/latest` doesn't exist
(the command above gets a 404), so a pre-release is installed by its tag:

```sh
curl -fsSL https://github.com/federicopasquarelli/audiopi-releases/releases/download/v0.1.0-beta.1/install.sh | sudo AUDIOPI_VERSION=v0.1.0-beta.1 bash
```

## The SD card image

The [installation guide](../guide/installation.md#with-raspberry-pi-imager)
has the steps. How it's built:

```sh
./dev.sh image               # release + image + manifest in data/dev/release
scripts/image.sh <dir>       # the image, from a release in <dir> (scripts/release.sh <dir>)
```

- **The base.** `scripts/imager-manifest.py lite` finds Raspberry Pi's
  current Raspberry Pi OS Lite (64-bit) in Imager's official list; the
  image is downloaded (kept in `<dir>/cache`) and checked against its
  SHA-256.
- **The install.** In a privileged Debian container, the image is grown by
  1 GiB (partition and file system), its partitions are mounted on loop
  devices, and `install.sh` runs in a chroot of it (arm64 through the
  host's QEMU: Docker Desktop has it, CI sets it up) with
  `AUDIOPI_IMAGE=1`: `setup.sh`'s image mode does everything but touch
  running services. What needs the board waits for the image's first start
  (`audiopi-first-boot.service`): the Pi 4/5 bootloader's power-off setting
  and the Wi-Fi radio on, for the setup hotspot.
- **The output.** `audiopi-arm64.img.xz`, and `audiopi-arm64.img.json` with
  its size and checksum, from which `scripts/imager-manifest.py write`
  makes `audiopi.rpi-imager-manifest`: one entry, "AudioPi", with the base
  image's customisation format (`cloudinit-rpi`), boards and capabilities,
  so Imager offers its settings.

Each image carries the Raspberry Pi OS of its build day; apt updates it from
there.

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
