# Security

## Privileges

- `audiopid` runs as the unprivileged `audiopi` user. Privileged actions
  (network, reboot, the boot configuration, plugin installs) go through
  D-Bus with polkit rules limited to that user, never `sudo`.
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

- The API is open on the LAN by default, like comparable players.
- The WebSocket checks `Origin`: a handshake whose `Origin` doesn't name the
  same host gets `403 cross_origin`. Clients that send no `Origin` (apctl,
  scripts) are allowed.
- There's no CORS by default.
- File paths from the API are normalized and must resolve
  inside a library root.
- Planned: an optional password for the web app (session cookie), and API
  tokens with scopes (`player`, `library:read`, `system`…). Plugins will get
  tokens limited to the scopes their manifest declares.

## Secrets

- Secrets are in `/data/config/secrets.toml`, mode 0600, one section per
  plugin. No route or event returns them, and a plugin's `Config` never
  prints them.
- Wi-Fi passwords in a preseed (planned) will be moved off the FAT boot
  partition when AudioPi first starts.
- Soloist's API key is passed on its command line (Soloist takes it no
  other way), so it's visible in `ps` to every local user, system daemons
  included. This is accepted: processes running as `audiopi` can read
  `secrets.toml` anyway, and the SSH user has sudo. Hiding other users'
  processes (`hidepid` on `/proc`) was rejected for now; it's revisited if
  Soloist adds another way to pass the key.

## Licensing as a boundary

`audiopid` links no GPL or LGPL code. GPL programs (BlueZ,
shairport-sync, Samba) run as separate processes.

## Remote access

SSH and the login are Raspberry Pi OS's, set in Raspberry Pi Imager when the
card is flashed. AudioPi never changes the users or their passwords, but
**Settings → Developer** can turn the SSH server on or off and rename the
device. The web app has no login, so anyone who can open it can do that;
logging in over SSH still takes the user's password or key. audiopid does
it through two root units polkit lets it start (`audiopi-hostname@<name>`,
`audiopi-ssh@on|off`), with the host name checked twice.
