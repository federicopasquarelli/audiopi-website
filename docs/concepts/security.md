# Security

## Privileges

- `audiopid` runs as the unprivileged **`audiopi`** user. Privileged actions
  (network, reboot, the boot configuration, plugin installs) go through
  D-Bus with **polkit rules limited to that user**, never `sudo`.
- The boot configuration is written by a root path unit that lets through
  only `dtparam=audio=on|off` and `dtoverlay=` lines naming an overlay that
  exists.
- Plugin install scripts run as root through
  `audiopi-plugin-install@<id>.service`, which only runs root-owned scripts
  from the root-owned plugins folder. One install or uninstall at a time.
- Planned systemd hardening: `ProtectSystem=strict`,
  `ReadWritePaths=/data`, `NoNewPrivileges`, `PrivateTmp`, a capability
  bounding set.

## The API

- **Open on the LAN** by default, like comparable players.
- **WebSocket `Origin` check:** a handshake whose `Origin` doesn't name the
  same host gets `403 cross_origin`. Clients that send no `Origin` (apctl,
  scripts) are allowed.
- **No CORS** by default.
- **Path safety:** file paths from the API are normalized and must resolve
  inside a library root.
- Planned: an optional password for the web app (session cookie), and API
  tokens with scopes (`player`, `library:read`, `system`…). Plugins will get
  tokens limited to the scopes their manifest declares.

## Secrets

- `/data/config/secrets.toml`, mode 0600, one section per plugin. Never
  returned by any route or event; a plugin's `Config` never prints them.
- Wi-Fi passwords in a preseed are moved off the FAT boot partition on first
  boot.
- Soloist's API key is passed on its command line (there's no other way), so
  it's visible in `ps` to users of the device.

## Licensing as a boundary

`audiopid` links no GPL or LGPL code. GPL programs (MPD, BlueZ,
shairport-sync, Samba) run as separate processes.

## Remote access

SSH is off in release images; a setting will enable it with key-only login.
Every image has the default login `pi` / `audiopi` (the dev image over SSH
too) until Raspberry Pi Imager's settings or `passwd` replace it.
