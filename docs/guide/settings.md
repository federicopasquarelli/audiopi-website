# Settings reference

All settings live in one file on the device, `/data/config/audiopi.toml`.
`audiopid` types and validates them, and each one has its own control in
**Settings**, which has a page per section (General, Theme, Network,
Audio, Library, Notifications, and on a Raspberry Pi Developer; for example
`/settings/audio`).

Through the API, read them with `GET /api/v1/settings` and change them with a JSON
merge patch (`PATCH /api/v1/settings`; `null` resets a key). Every change is
pushed to all clients as `settings.changed`. See [the API](../api/rest/system.md).

| Key | Default | Rules and effect |
|---|---|---|
| `device.name` | `AudioPi` | 1–63 characters, no control characters. Also the Spotify, AirPlay and Bluetooth name, unless their plugin's card sets another |
| `audio.output` | `builtin` | `builtin`, `usb` or `hat:<name>` (from `GET /audio/outputs`). Rewrites the boot configuration; takes effect after a reboot |
| `audio.sample_rate` | `0` | `0` (follow the source), or 44100, 48000, 88200, 96000, 176400, 192000 Hz. Takes effect at once |
| `audio.mono` | `false` | Mix to one channel on every speaker. Takes effect at once |
| `audio.direct` | `false` | Direct output: the volume held at 100, and the sample rate, mono, filters, fades, crossfade and ReplayGain left out, so the queue reaches the DAC unchanged. Takes effect at once |
| `playback.resume` | `false` | After a restart, play again if it was playing |
| `playback.fade_ms` | `0` | 0–2000. Fade out on pause, stop and skips; fade in on resume |
| `playback.crossfade_ms` | `0` | 0–10000, in whole seconds. Each queue track's end overlaps the next one's start over this long; `0` plays them gaplessly. Not bit-perfect while fading. Takes effect at once |
| `playback.replay_gain` | `off` | `off`, `track`, `album` or `auto` (album gain while the queue plays in order, track gain while shuffled). Applies the files' ReplayGain tags (and Opus's own gains) to the queue |
| `library.roots` | `["/data/music"]` | Absolute paths, no trailing `/`, no `.`/`..`/`//`, none inside another, at most 32. Changing it starts a scan. A patch replaces the whole list |
| `library.history_days` | `90` | 0–3650. Plays older than this are dropped from the history; `0` keeps them forever |
| `notifications.kinds` | `{}` | Kinds of [notification](./notifications.md) turned on (`true`) or off (`false`): `library_scan` for the system's, `<plugin>.<kind>` for a plugin's (`bluetooth.device_connected`). A kind left out takes its default. Merged kind by kind; `null` puts one back to its default |
| `network.wifi_power_save` | `false` | Wi-Fi power saving. Off, because on the Pi it makes Bluetooth audio drop out and lag. A change reconnects the Wi-Fi network in use |
| `server.listen` | `0.0.0.0:80` | Address and port; takes effect after a restart. Not used by the desktop app (port 7680) |
| `server.hostname` | `audiopi` | The desktop app only: its own name on the network, `http://audiopi.local:7680`, next to the computer's own name. Letters, digits and hyphens, at most 63. Changed in **Settings → General** |
| `setup.completed` | `false` | While `false`, the app shows the setup wizard |
| `appearance.mode` | `auto` | `light` or `dark` in every browser and the phone app; `auto` follows each one's own setting |
| `appearance.palette` | `default` | The app's colours, the same in every browser and the phone app: `default`, `ocean`, `forest`, `sunset`, `rose`, `mocha`, `graphite`, `lavender`, `lagoon`, `crimson`, `amber`, `plum` or `slate` |

```sh
curl -X PATCH http://audiopi.local/api/v1/settings \
  -H 'Content-Type: application/json' \
  -d '{"device": {"name": "Kitchen"}, "playback": {"fade_ms": 400}}'
```

A misspelled key is an error (`unknown_setting`), and a value that breaks a
rule is `invalid_setting`. On any error nothing changes.

## Developer settings

**Settings → Developer** (on a Raspberry Pi, not in the desktop app)
changes two things that belong to the system rather than to AudioPi's
settings file:

- **Host name**: the device's name on the network, the `<name>` in
  `http://<name>.local` (and in `ssh <user>@<name>.local`). Letters, digits
  and hyphens, at most 63. A page opened at the old name moves to the new
  one by itself; the old name stops answering. It isn't the device name in
  **General**, which is what AirPlay, Spotify and Bluetooth show (unless
  their plugin's card gives them a name of their own).
- **SSH**: turns the SSH server on (now and at every start) or off. You log
  in as the user set up in Raspberry Pi Imager. Turn it on only on a
  network you trust.

Uninstalling AudioPi leaves both as they are. Through the API:
[developer settings](../api/rest/system.md#developer-settings).

In the desktop app, **Settings → General → Network name** is AudioPi's own
name on the network (`http://<name>.local:7680`). The computer keeps its
own name too. See [the desktop app](./desktop-app.md#its-name-on-the-network).

## Plugin settings

The Plugins page (in the sidebar, or the last row of the Settings page on
a phone) lists every plugin, with **Install** for the ones not
installed. A plugin that can be misused (Soulseek, which can download
music unlawfully) first shows a disclaimer: **Install** stays off until you
tick "I've read this and accept it", and it asks again at every install.
The text stays at the bottom of the plugin's page. An installed plugin has a switch to turn it off (its program
stops and it's gone from AudioPi until you turn it on again; its settings
stay) and its own page with its status, its settings (generated from its
manifest) and **Uninstall**, which asks first: uninstalling deletes the
plugin's settings, sign-ins and data (`/data/plugins/<id>`), so installing it
again starts from scratch. Settings are stored in
`/data/config/plugins.toml`. Secret ones, such as an API key, go in
`/data/config/secrets.toml`, which only the service can read, and the API
never returns them. Change them with
`PATCH /api/v1/plugins/{id}/settings`.

## Per-browser choices

The language (English, Danish, French, German, Italian, Portuguese
(Brazilian), Spanish and Swedish) is remembered by each browser. Light or
dark and the colours are the device's (`appearance.mode`,
`appearance.palette`), the same everywhere.
