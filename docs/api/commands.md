# Commands

A command is one action with one implementation, reachable two ways:

::: code-tabs
@tab REST

```sh
curl -X PUT http://audiopi.local/api/v1/player/volume -d '{"volume": 40}'
```

@tab WebSocket

```json
{ "id": 7, "op": "command", "command": { "name": "player.volume", "params": { "volume": 40 } } }
```

@tab apctl

```sh
apctl cmd player.volume '{"volume": 40}'
```

:::

The WebSocket reply is an `ack` whose `result` is what the REST route
returns (`PlayerState`, `QueueView`, `Settings`, `NetworkState`,
`PluginInfo`, `PlaylistSummary`…), or an `error` with the REST route's
`code`. Commands without parameters leave `params` out. Commands on one
resource (`playlists.rename`, `plugins.install`) take its `id` in `params`.

## Every command

Generated from the spec's `Command` schema:

<WsCommands />

## Error codes by command

| `code` | From |
|---|---|
| `bad_request` | Parameters of the wrong shape, or an unknown command |
| `not_found` | An unknown queue item, album, folder, track, source, plugin or playlist |
| `queue_empty`, `nothing_playable`, `player_unavailable` | Player and queue commands |
| `unknown_setting`, `invalid_setting`, `internal` | `settings.patch` |
| `no_wifi`, `busy`, `invalid_params`, `network_error` | Network commands |
| `busy`, `reboot_failed` / `shutdown_failed` | `system.reboot`, `system.shutdown` |
| `invalid_secret`, `source_failed`, `source_unavailable` | `sources.login`, `sources.logout` |
| `busy`, `installed`, `not_installed`, `invalid_params`, `plugin_failed` | Plugin commands |
| `invalid_tags` | `library.edit_tags`, `.edit_tags_batch` (files that can't be written are in its result's `failed`) |
| `bad_request` | `library.move` with no moves or more than 500 (moves that can't be made are in its result's `failed`) |
| `invalid_params`, `queue_empty` | Playlist commands, `queue.save` |
