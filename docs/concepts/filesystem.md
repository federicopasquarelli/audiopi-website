# Filesystem and updates

## Layout on the device

| Path | Content | Mode |
|---|---|---|
| `/` | The system (A or B slot) | read-only |
| `/boot/firmware` | Firmware, `config.txt` (which includes `audiopi.txt`, the output's lines), an optional `audiopi.toml` preseed | rw, FAT |
| `/data` | The persistent partition, grown to fill the card on first boot | rw, ext4 |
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
| `/usr/lib/audiopi/plugins/` | Plugin manifests, scripts and programs | root-owned |

`/data` is owned by root; each folder by whoever writes it, so no service can
swap a folder another trusts.

## Configuration

One file, `/data/config/audiopi.toml`, written atomically (temp file, fsync,
rename) on every change and published as `settings.changed`. Never an ad-hoc
config file elsewhere.

## The image <Badge text="planned" type="warning" />

Built with `rpi-image-gen` from its `trixie-minbase` layer: it starts nearly
empty and contains only what AudioPi's layers list. No man pages, docs,
compilers, Python, Node or Docker.

| Area | Contents |
|---|---|
| Boot | Raspberry Pi firmware and kernel, DAC overlays |
| Init | systemd (trimmed), journald to RAM |
| Network | NetworkManager, avahi-daemon |
| Audio | PipeWire, WirePlumber, pipewire-alsa, pipewire-pulse, ALSA utilities |
| Players | MPD |
| Storage | ext4, FAT, exFAT and NTFS drivers, AudioPi's USB automount (udev + `systemd-mount`), `ntfsfix`, cifs-utils, nfs-common (Samba's smbd comes with the Network shares plugin) |
| Updates | RAUC |
| AudioPi | `audiopid`, with the web app embedded |

Plugins add their own packages when installed (shairport-sync, BlueZ).

## Updates <Badge text="planned" type="warning" />

- **A/B root partitions with RAUC.** The update goes to the inactive slot;
  the bootloader tries it once, and the new system marks itself good only
  after `audiopid` reports healthy. Otherwise the next boot returns to the
  previous slot.
- **Signed bundles**, checked against a key in the image.
- **Stable and beta channels.**
- `/data` is untouched; settings and database migrations run when the new
  `audiopid` starts.
- Soloist updates are separate (the Spotify plugin's own updater).
