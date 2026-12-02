# Errors

Every error is:

```json
{ "error": { "code": "not_found", "message": "Album not found" } }
```

with a matching HTTP status. `code` is stable and meant for programs;
`message` is for people and may change. Over the WebSocket the same `code`
and `message` come in an `error` reply.

## Codes

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | The body isn't JSON, has the wrong shape, or a required query is missing |
| 403 | `cross_origin` | A WebSocket handshake from another site |
| 404 | `not_found` | Unknown album, track, folder, queue item, playlist, source, plugin, action, player (`?player=`) or phone handle, or nothing playable behind the URIs |
| 409 | `queue_empty` | Play with nothing in the queue; save an empty queue |
| 409 | `nothing_playable` | No queue item can be played |
| 409 | `not_seekable` | Seek while what plays can't seek (a stream, or a source that can't) |
| 409 | `volume_fixed` | Volume or mute while direct output (`audio.direct`) holds the volume at 100 |
| 409 | `phone_not_connected` | `player.transfer` to a phone whose engine socket isn't open |
| 409 | `busy` | Something that runs one at a time is already running (a Wi-Fi join, a plugin install, the boot config being written) |
| 409 | `no_wifi` | No Wi-Fi that AudioPi manages |
| 409 | `installed` / `not_installed` | Plugin install / uninstall in the wrong state |
| 422 | `unknown_setting` | A settings key that doesn't exist (a typo) |
| 422 | `invalid_setting` | A settings value that breaks a rule |
| 422 | `disclaimer_not_accepted` | Installing a plugin with a disclaimer without `accept_disclaimer: true` |
| 422 | `invalid_params` | A parameter that breaks a rule (SSID length, playlist name, plugin setting, a `player.transfer` between two phones) |
| 422 | `invalid_tags` | A tag value that breaks a rule |
| 422 | `invalid_secret` | An empty or multi-line API key |
| 422 | `unreadable` | A file whose tags can't be read |
| 500 | `internal` | The settings file couldn't be saved |
| 502 | `source_failed` | A source failed to answer |
| 502 | `plugin_failed` | A plugin refused an action (its message says why) |
| 502 | `network_error` | NetworkManager failed |
| 502 | `reboot_failed` / `shutdown_failed` | The system refused |
| 503 | `source_unavailable` | A source can't serve this now (offline, signed out), or a receiver holding the output doesn't support the control |
| 503 | `player_unavailable` | The audio engine isn't connected to PipeWire (a phone's player: the phone isn't) |

The [engine socket](./websocket.md#the-engine-socket) has no error replies:
it's closed (code 1008) with a reason, `hello_first`, `bad_id`, or
`too_many_phones` for a new phone past the 8 a device keeps.

Each area's page lists its own errors, and every endpoint's responses are in
the [API explorer](./explorer.md).
