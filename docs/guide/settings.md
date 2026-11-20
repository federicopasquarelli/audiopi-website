# Settings reference

All settings live in one file on the device, `/data/config/audiopi.toml`.
They're typed and validated in `audiopid`, and each one has its own control in
**Settings** (sections: General, Network, Audio, Library, Notifications;
each one its own page, `/settings/audio`).

From the API: read them with `GET /api/v1/settings`, change them with a JSON
merge patch (`PATCH /api/v1/settings`; `null` resets a key). Every change is
pushed to all clients as `settings.changed`. See [the API](../api/rest/system.md).

| Key | Default | Rules and effect |
|---|---|---|
| `device.name` | `AudioPi` | 1–63 characters, no control characters. Also the Spotify, AirPlay and Bluetooth name |
| `audio.output` | `builtin` | `builtin`, `usb` or `hat:<name>` (from `GET /audio/outputs`). Rewrites the boot configuration; takes effect after a reboot |
| `audio.sample_rate` | `0` | `0` (follow the source), or 44100, 48000, 88200, 96000, 176400, 192000 Hz. Takes effect at once |
| `audio.mono` | `false` | Mix to one channel on every speaker. Takes effect at once |
| `playback.resume` | `false` | After a restart, play again if it was playing |
| `playback.fade_ms` | `0` | 0–2000. Fade out on pause, stop and skips; fade in on resume |
| `library.roots` | `["/data/music"]` | Absolute paths, no trailing `/`, no `.`/`..`/`//`, none inside another, at most 32. Changing it starts a scan. A patch replaces the whole list |
| `library.history_days` | `90` | 0–3650. Plays older than this are dropped from the history; `0` keeps them forever |
| `notifications.kinds` | `{}` | Kinds of [notification](./notifications.md) turned on (`true`) or off (`false`): `library_scan` for the system's, `<plugin>.<kind>` for a plugin's (`bluetooth.device_connected`). A kind left out takes its default. Merged kind by kind; `null` puts one back to its default |
| `server.listen` | `0.0.0.0:80` | Address and port; takes effect after a restart |
| `setup.completed` | `false` | While `false`, the app shows the setup wizard |

```sh
curl -X PATCH http://audiopi.local/api/v1/settings \
  -H 'Content-Type: application/json' \
  -d '{"device": {"name": "Kitchen"}, "playback": {"fade_ms": 400}}'
```

A typo in a key is an error (`unknown_setting`), not silently ignored; a value
that breaks a rule is `invalid_setting`. On any error nothing changes.

## Plugin settings

The Plugins page lists every plugin: **Install** for the ones not
installed, and for each installed one a switch to turn it off (its program
stops and it's gone from AudioPi until you turn it on again; its settings
stay) and its own page, with its status, its settings (generated from its
manifest) and **Uninstall**. Settings are stored in
`/data/config/plugins.toml`. Secret ones (an API key) go in `/data/config/secrets.toml`, readable only by the service, and are
never returned by the API. Change them with
`PATCH /api/v1/plugins/{id}/settings`.

## Per browser, not per device

The theme (light, dark, system) and the language (English, Italian) are
remembered by each browser.
