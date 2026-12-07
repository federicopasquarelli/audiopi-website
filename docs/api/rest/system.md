# System and settings

## Device

`GET /system` → `SystemInfo`:

```json
{ "name": "Living room", "version": "0.1.0", "api": 1, "uptime_ms": 2792 }
```

## Settings

`GET /settings` returns the full `Settings`. `PATCH /settings` takes a
JSON merge patch (RFC 7396): only the keys given change, `null` resets a
key to its default, arrays are replaced whole.

```sh
curl -X PATCH http://audiopi.local/api/v1/settings \
  -H 'Content-Type: application/json' \
  -d '{"device": {"name": "Living room"}}'
```

It returns the new settings and pushes `settings.changed` to every client.
On any error nothing changes. WebSocket: `settings.patch`.

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | Not JSON, not an object, or a value of the wrong type |
| 422 | `unknown_setting` | A key that doesn't exist |
| 422 | `invalid_setting` | A value that breaks a rule |
| 500 | `internal` | The file couldn't be saved |

Every key, default and rule is in the [settings reference](../../guide/settings.md).

## Device folders

`GET /fs/dirs?path=` → `DirListing`: the subfolders of a folder on the
device (not only the library), for the folder picker. Folders only, hidden
ones skipped, natural order. `path` defaults to `/` and must be absolute
without `.`/`..` (`400`); `404` if it doesn't exist, `403` if it can't be
read.

## Power

| Call | Answers | Errors |
|---|---|---|
| `POST /system/reboot` | `202 {"rebooting": true}`; the connection drops, reconnect when it's back | `409 busy` (the audio output is still being written), `502 reboot_failed` |
| `POST /system/shutdown` | `202 {"shutting_down": true}`; stays off until power is cut and restored | `409 busy`, `502 shutdown_failed` |

WebSocket: `system.reboot`, `system.shutdown`.

## Developer settings

The host name and the SSH server, on a Raspberry Pi only (on a desktop
computer each answers `409 unsupported`).

| Call | Answers | Errors |
|---|---|---|
| `GET /system/developer` | `DeveloperState`: `{"hostname": "audiopi", "ssh": false, "ssh_running": false}` (`ssh`: starts at boot; `ssh_running`: runs now) | `502 system_failed` |
| `POST /system/hostname` `{"hostname": "kitchen"}` | `DeveloperState`. The device then answers at `kitchen.local`, no longer at the old name; `network.state`'s `hostname` follows | `422 invalid_hostname` (not 1–63 letters, digits and hyphens, or a hyphen first or last), `409 busy`, `502 system_failed` |
| `POST /system/ssh` `{"enabled": true}` | `DeveloperState`. On: starts now and at every boot; off: stops (open sessions stay) and stays off | `409 busy`, `502 system_failed` |

WebSocket: `system.hostname` (`hostname`), `system.ssh` (`enabled`). The
host name isn't the device name (`device.name`), which is a setting.

## The spec

`GET /openapi.json` serves the OpenAPI 3.1 spec itself.

## Endpoints

<ApiSpec :tags="['system', 'settings']" />
