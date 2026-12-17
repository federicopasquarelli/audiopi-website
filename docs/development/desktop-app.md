# AudioPi on a desktop

<Badge text="Linux, new" type="warning" />

AudioPi runs on a desktop computer as the same `audiopid` with
`--platform desktop`. A small tray app, `audiopi-desktop`, starts it and
opens the web app in the browser. The [user guide page](../guide/desktop-app.md)
shows what users see.

## audiopid on a desktop

`audiopid --platform desktop` (or `AUDIOPI_PLATFORM=desktop`):

| | On a Pi | On a desktop |
|---|---|---|
| Data | `/data` | `$XDG_DATA_HOME/audiopi` (`~/.local/share/audiopi`) |
| Run folder | `/run/audiopi` | `$XDG_RUNTIME_DIR/audiopi` |
| Listens on | `server.listen` (`0.0.0.0:80`) | `0.0.0.0:7680` (`--listen` wins) |
| `.local` name | The Pi's host name (Settings → Developer) | Its own, `server.hostname` (`audiopi`), published with the computer's addresses through its avahi-daemon (on macOS, Bonjour's `dns-sd` command, with one address); the computer's host name is left alone |
| Library at first start | `/data/music` | the user's music folder (`XDG_MUSIC_DIR`, else `~/Music`) |
| Network | NetworkManager, setup hotspot | not managed |
| Audio output | boot configuration, reboot | the computer's own (`audio.output` only kept) |
| `system.reboot`, `.shutdown` | logind | `409 unsupported` |
| Plugins | every one; scripts run as root through systemd | those with `desktop = true` in their manifest, from `plugins/` next to `audiopid`; no script runs |
| Audio switch | on | on: it mutes only AudioPi's own streams |
| Output format (rate, mono, direct) | on | off: PipeWire's rate is every application's |

`GET /api/v1/system` says which in `platform` (`device` or `desktop`). The
web app reads it (`useDevice().desktop`) and hides the Network section, the
power menu, the audio output and sound settings, and the setup wizard's
audio step.

### Plugins on a desktop

A plugin whose [manifest](../plugins/manifest.md) says `desktop = true` is
listed on a desktop, and only those are. Installing and uninstalling there
run none of its scripts, which set up a Pi as root: AudioPi only starts it,
or stops it and deletes its settings and data. So a desktop plugin needs
nothing its `install.sh` would set up, or says itself what's missing.
`apply.sh` doesn't run there either: a plugin with both `desktop` and
`apply` has to manage without it. The program learns it's on a desktop
from `AUDIOPI_PLUGIN_DESKTOP=1` (`Host::desktop()` in the SDK), and a
setting marked `desktop = false` isn't listed there.

The desktop's plugins: Spotify (Soloist's x86_64 build), YouTube,
SoundCloud, Bandcamp, Radio, Jellyfin, LRCLIB, MusicBrainz, the organizer,
Soulseek and AudioPi Anywhere. Not AirPlay for now.

AudioPi Anywhere on a desktop only shows the computer's own Tailscale,
which belongs to the whole computer: no buttons, no preferences set, no
HTTPS (its `https` setting is `desktop = false`). Not signed in, its card
says to sign in with the computer's app; no tailscaled, to install it. On
macOS it reads the standalone app's port and token from `/Library/Tailscale`
(the token needs an administrator's account); the App Store's app keeps them
in its sandbox, so the card says it can't read the address.

The audio switch runs as on a Pi, so a receiver taking over mutes the
queue's stream even if its pause fails. It's started without an output
format: `clock.force-rate` and the smart filters are left alone.

## The tray app

```
desktop/
├─ Cargo.toml        its own workspace (not core/'s), same lints and release profile
├─ src/
│  ├─ main.rs        the Event type, the main loop
│  ├─ server.rs      runs audiopid --platform desktop, restarts it, stops it with SIGTERM
│  ├─ device.rs      audiopid's WebSocket: player.state, commands
│  ├─ app.rs         the state, and the menu built from it
│  ├─ mpris.rs       the desktop's media controls (MPRIS)
│  ├─ strings.rs     the menu's texts in the web app's languages
│  ├─ icon.rs        the icon, drawn from favicon.svg's shapes
│  └─ autostart.rs   Start at login (XDG autostart)
├─ linux/install.sh  the package's installer (~/.local/lib/audiopi)
└─ package.sh        builds the Linux package for a release
```

- **audiopid.** The app starts the `audiopid` next to it (`AUDIOPI_DAEMON`
  names another one). If it stops, the app starts it again after waits of
  1 to 30 s. Quit sends it SIGTERM so it saves the queue, then kills it
  after 8 s. If something already answers on port 7680 (an `audiopid` left
  running), the app uses that one.
- **The icon.** A left click opens `http://localhost:7680/`. The menu is
  built as data from the state, and the native menu is rebuilt only when
  that changes.
- **Media controls.** On Linux the app is an MPRIS player
  (`org.mpris.MediaPlayer2.audiopi`, zbus 5 like ksni), so the media keys
  and GNOME's and KDE's panel players show and control what plays. Its
  properties come from `player.state` (the position from `position_ms` and
  `position_ts`, `Seeked` when it jumps); its methods are sent back as
  commands on the WebSocket. Raise opens the web UI.
- **Tray.** [tray-icon](https://crates.io/crates/tray-icon) with its `ksni`
  backend: the StatusNotifierItem D-Bus protocol in pure Rust, with no GTK
  or libappindicator. The app has its own workspace because ksni brings
  zbus 5, while the core uses zbus 6. The macOS code (AppKit through
  `tao`) is packaged by `desktop/macos/package.sh`.

## Building and checking

```sh
./dev.sh desktop       # the web UI, audiopid (release), the desktop plugins and the tray app → data/dev/desktop/
data/dev/desktop/audiopi-desktop
```

Stop `./dev.sh run` first, because it uses port 7680 too. The data goes to
your own `~/.local/share/audiopi`.

Run that way, nothing is installed, so the desktop has no `audiopi.desktop`
entry: the media controls name AudioPi but show a generic icon (MPRIS's
`DesktopEntry` names the entry, and the panel takes its icon from there).
`data/dev/desktop/install.sh` installs the build as a release would (into
`~/.local`, with the entry and the icons); `--uninstall` removes it.

`./dev.sh check` runs the tray app's fmt, clippy and tests. CI's `desktop`
job also runs clippy for macOS: clippy doesn't link, so no Apple tools are
needed.

CI's `macos` job, on GitHub's `macos-15` runner (Apple silicon), builds
the Mac version with `desktop/macos/package.sh`: `AudioPi.app` (a menu-bar
app, without a Dock icon, not signed by an Apple developer) in a disk image,
`audiopi-desktop-macos-arm64.dmg`, attached to the run as the artifact
`desktop-macos`. Its plugins are the desktop ones whose manifest `os`
allows macOS, so not Spotify. The script fails if a program links a
library a Mac doesn't have (Homebrew's, say). On a Mac, audiopid plays
through CoreAudio instead of PipeWire. CI requires the job; its
`cargo check` step lists every crate that doesn't compile. The Release
workflow builds it the same way. To try a branch's build on a Mac,
`./dev.sh ci-builds [branch]` downloads the newest successful run's
`.dmg` into `data/dev/ci/<branch>/` (it needs GitHub's `gh`, signed in).

To try a build on a Mac: download the artifact from the run's page, unzip
it, open the disk image and drag AudioPi to Applications, then remove the
quarantine flag macOS puts on downloads (`xattr -dr com.apple.quarantine
/Applications/AudioPi.app`, or open it once and click Open Anyway in System
Settings → Privacy & Security). Allow incoming connections when macOS asks, so phones on the
network reach it on port 7680.

## Releases

The Release workflow's `desktop` job runs on GitHub's Ubuntu 24.04 runner.
It installs libpipewire, libopus and clang, builds the web app, then runs
`desktop/package.sh`, which makes `audiopi-desktop-linux-x86_64.tar.gz`:

- the tray app, a static musl build,
- `audiopid` built on the runner, which needs glibc 2.39 or later and
  links the system's libpipewire and libopus,
- `plugins/<id>/`: each desktop plugin's `plugin.toml` and `bin/<program>`,
  built on the runner too (no scripts),
- `install.sh` and the icon (`audiopi.png`, and `audiopi.svg` for small
  sizes).
