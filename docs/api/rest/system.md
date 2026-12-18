# System and settings

## Device

`GET /system` → `SystemInfo`:

```json
{
  "name": "Living room", "version": "0.1.0", "api": 1, "uptime_ms": 2792, "platform": "desktop",
  "address": "http://192.168.1.20:7680",
  "local_address": "http://audiopi.local:7680",
  "open_link": "https://audiopi-push.onrender.com/open/#192.168.1.20:7680"
}
```

`address` is where a phone on the same network reaches AudioPi, by IP
address; `local_address` is the same by its `.local` name (`null` while the
name doesn't answer), which keeps working when the IP address changes.
`open_link` opens `address` on a phone, in AudioPi's app when it's
installed; it's what the setup wizard's QR code holds on a computer.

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

The host name and the SSH server. On a desktop computer the host name is
AudioPi's own name for the computer (`server.hostname`, published next to
the computer's own name, which stays as it is), and `system.ssh` answers
`409 unsupported`.

| Call | Answers | Errors |
|---|---|---|
| `GET /system/developer` | `DeveloperState`: `{"hostname": "audiopi", "hostname_status": "active", "ssh": false, "ssh_running": false}` (`hostname_status`: `active`, `registering`, `taken` by another device, or `unavailable` without avahi-daemon; always `active` on a Pi. `ssh`: starts at boot; `ssh_running`: runs now) | `502 system_failed` |
| `POST /system/hostname` `{"hostname": "kitchen"}` | `DeveloperState`. The device then answers at `kitchen.local`, no longer at the old name; `network.state`'s `hostname` follows. On a desktop it answers once the network was asked (a few seconds), and the name is kept in `server.hostname` | `422 invalid_hostname` (not 1–63 letters, digits and hyphens, or a hyphen first or last), `409 busy`, `502 system_failed` |
| `POST /system/ssh` `{"enabled": true}` | `DeveloperState`. On: starts now and at every boot; off: stops (open sessions stay) and stays off | `409 busy`, `409 unsupported` (a desktop computer), `502 system_failed` |

WebSocket: `system.hostname` (`hostname`), `system.ssh` (`enabled`). The
host name isn't the device name (`device.name`), which is a setting.

## Finding AudioPis on the network

Every AudioPi announces the DNS-SD service `_audiopi._tcp` over mDNS
(IPv4), so a client can list the AudioPis on its network without an
address typed in; the phone app's address screen does. The port is the
API's (80 on a Pi, 7680 on a desktop computer), the service's name is the
device name (` #2` added while another service has it), and its TXT
entries are:

| Key | Value |
|---|---|
| `id` | 16 hex digits, stable for this AudioPi: tells two with the same name apart |
| `platform` | `device` or `desktop`, as in `GET /system` |
| `api` | The API version, `1` |
| `version` | audiopid's version |
| `host` | The `.local` name to connect by, without `.local` |

Connect to `http://<host>.local[:<port>]`, or to the resolved address when
the name doesn't resolve, and check with `GET /system`. Networks that keep
devices apart (guest Wi-Fi, some mesh systems) pass no mDNS.

```sh
avahi-browse -rt _audiopi._tcp     # Linux
dns-sd -B _audiopi._tcp            # macOS
```

## The spec

`GET /openapi.json` serves the OpenAPI 3.1 spec itself.

## Endpoints

<ApiSpec :tags="['system', 'settings']" />
