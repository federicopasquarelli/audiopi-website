# Filesystem and updates

## Layout on the device

| Path | Content | Mode |
|---|---|---|
| `/` | Raspberry Pi OS's system partition, grown to the card on its first boot | rw, ext4 |
| `/opt/audiopi/` | AudioPi's programs: `bin/audiopid`, `plugins/<id>/` (manifests, scripts, programs), `libexec/` helper scripts | root-owned |
| `/boot/firmware` | Firmware, `config.txt` (which includes `audiopi.txt`, the output's lines), an optional `audiopi.toml` preseed | rw, FAT |
| `/data` | AudioPi's data, a folder on the system partition | rw |
| `/data/config/audiopi.toml` | All settings | |
| `/data/config/plugins.toml` | Installed plugins and their settings | |
| `/data/config/secrets.toml` | Secrets (API keys), owner-only, never returned by the API | 0600 |
| `/data/db/` | `library.db` and other SQLite files | |
| `/data/state/` | `queue.json`, `playback.json`, the boot config staging | |
| `/data/network/connections/` | Saved Wi-Fi networks | root, 0700 |
| `/data/music/` | Internal music storage | |
| `/data/cache/` | Cover thumbnails, service caches | |
| `/data/plugins/<id>/` | Each installed plugin's data (Spotify's Soloist binary and state…) | |
| `/data/samba/` | The Network shares plugin's: Samba's password database, its state and the plugin's checked settings | root |
| `/data/INTERNAL/` | A folder to copy music into over the network, created and shared by default by the Network shares plugin | service user |
| `/media/<label>` | USB drives (`/media` is a tmpfs) | |
| `/run/audiopi/` | Runtime: MPD's socket, plugin sockets and run folders | tmpfs |

`/data` is owned by root and each folder by whoever writes it, so no service
can swap out a folder another service trusts.

## Configuration

All settings are in one file, `/data/config/audiopi.toml`, written
atomically (temp file, fsync, rename) on every change and published as
`settings.changed`. AudioPi keeps no other config files.

## What AudioPi installs

AudioPi runs on stock Raspberry Pi OS Lite and adds only what it needs,
installed by `install.sh` (see [Installation](../guide/installation.md)):

| Area | Contents |
|---|---|
| Network | NetworkManager's hotspot helpers (dnsmasq-base), polkit, avahi-daemon |
| Audio | PipeWire, WirePlumber, MPD |
| Storage | AudioPi's USB automount (udev + `systemd-mount`), `ntfsfix` (Samba's smbd comes with the Network shares plugin) |
| AudioPi | `/opt/audiopi`: `audiopid` with the web app embedded, the plugins |

Plugins add their own packages when installed (shairport-sync, BlueZ).

## Updates

- To update AudioPi, run `install.sh` again. It replaces `/opt/audiopi` and
  AudioPi's files in `/etc`, then restarts `audiopid`. Updating from
  Settings is planned.
- `/data` is untouched; settings and database migrations run when the new
  `audiopid` starts.
- The system's own packages are updated by Raspberry Pi OS, through apt.
- Soloist updates are separate (the Spotify plugin's own updater).
