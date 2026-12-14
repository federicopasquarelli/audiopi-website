# Commands

A command is one action with one implementation, reachable two ways:

::: code-group
```sh [REST]
curl -X PUT http://audiopi.local/api/v1/player/volume -d '{"volume": 40}'
```

```json [WebSocket]
{ "id": 7, "op": "command", "command": { "name": "player.volume", "params": { "volume": 40 } } }
```

```sh [apctl]
apctl cmd player.volume '{"volume": 40}'
```

:::

The WebSocket reply is an `ack` whose `result` is what the REST route
returns (`PlayerState`, `QueueView`, `Settings`, `NetworkState`, `PhonesState`,
`PluginInfo`, `PlaylistSummary`…), or an `error` with the REST route's
`code`. Commands without parameters leave `params` out. Commands on one
resource (`playlists.rename`, `plugins.install`) take its `id` in `params`.

Player and queue commands act on the device's player. A `player` next to
`command` picks another: a phone's own id, for that phone's own player
(only the phone app sends it, see [Player](./rest/player.md#playing-on-a-phone)).
Other commands ignore it.

```json
{ "id": 9, "op": "command", "player": "5f0c…", "command": { "name": "player.transfer", "params": { "to": "device" } } }
```

## Every command

Every command has a REST route, and that endpoint's description names it
(``WebSocket: `player.volume` ``). Its parameters are the endpoint's request
body. See each area's [REST page](./rest/index.md), or every endpoint in the
[API explorer](./explorer.md).

## Error codes by command

| `code` | From |
|---|---|
| `bad_request` | Parameters of the wrong shape, or an unknown command |
| `not_found` | An unknown queue item, album, folder, track, source, plugin or playlist |
| `queue_empty`, `nothing_playable`, `player_unavailable` | Player and queue commands (`not_found`: an unknown `player` too) |
| `invalid_params`, `not_found`, `phone_not_connected` | `player.transfer` (`invalid_params`: between two phones; `not_found`: an unknown `to`) |
| `not_found` | `phone.forget` (an unknown handle) |
| `not_found`, `too_many_phones`, `invalid_params` | `phone.push` (`not_found`: an `id` that can't be a phone's; `invalid_params`: a token that can't be one) |
| `unknown_setting`, `invalid_setting`, `internal` | `settings.patch` |
| `no_wifi`, `busy`, `invalid_params`, `network_error` | Network commands |
| `busy`, `reboot_failed` / `shutdown_failed` | `system.reboot`, `system.shutdown` |
| `invalid_secret`, `source_failed`, `source_unavailable` | `sources.login`, `sources.logout` |
| `busy`, `installed`, `not_installed`, `invalid_params`, `plugin_failed` | Plugin commands |
| `invalid_tags` | `library.edit_tags`, `.edit_tags_batch` (files that can't be written are in its result's `failed`) |
| `bad_request` | `library.move` with no moves or more than 500 (moves that can't be made are in its result's `failed`); `library.set_artist_image` with a `url` that isn't an http(s) URL |
| `invalid_params`, `queue_empty` | Playlist commands, `queue.save` |
