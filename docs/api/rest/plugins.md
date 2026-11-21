# Plugins

Sources that are programs of their own, one folder each in the plugins
folder (`/opt/audiopi/plugins` on the device). An installed plugin runs
and is a source like any other. The list is pushed on the `plugins` topic
(`plugins.changed`). To write one, see [Plugins](../../plugins/README.md).

| Status | `code` | When |
|---|---|---|
| 404 | `not_found` | No such plugin or action |
| 409 | `installed` / `not_installed` | Already installed / not installed |
| 409 | `disabled` | Turned off: no actions |
| 409 | `busy` | It, or another plugin, is being installed or uninstalled: one at a time (the message names it) |
| 422 | `disclaimer_not_accepted` | Install of a plugin with a disclaimer without `"accept_disclaimer": true` |
| 422 | `invalid_params` | An unknown setting or a bad value |
| 502 | `plugin_failed` | The plugin failed an action |

## The list

`GET /plugins` → `PluginInfo[]`, by name: the manifest (`id`, `name`,
`version`, `api`, `kind`, `capabilities`, `exec`, `settings`, `actions`,
`item_actions`, `streams`, `live`, `apply`, `ui`, `strings`), and:

- `state`: `available`, `installing`, `installed`, `uninstalling`; `error`:
  why the last install or uninstall failed.
- `enabled`: installed and turned on; `false` when not installed.
- `apply_error`: why its `apply.sh` (manifest `apply`) last failed to put
  its settings into the system; `null` once a run succeeded.
- When installed: `status` (the source status), `values` (its settings,
  defaults filled in), `secrets` (which secret settings are set, never their
  values), and `view`:

| `view` field | |
|---|---|
| `notice` | A text under the status |
| `links` | Pages to open in a new tab (`label`, `url`) |
| `input` | A text to ask for, with `label`, `help` and the `action` that gets it as `{"value": "…"}` |
| `items` | A list (paired devices…), each with `id`, `title`, `subtitle`, `icon`, `actions` |
| `actions` | The card's buttons to show now; all of the manifest's when absent |

Texts are keys into the manifest's `strings` per language
(`{"key": "ready_help", "params": {"name": "Kitchen"}}` fills `{name}`).

## Install and uninstall

`POST /plugins/{id}/install`, `/uninstall` answer at once (`202`) with the
plugin in `installing` / `uninstalling`; the outcome follows as
`plugins.changed`. Installing runs its `install.sh` as root (through
`audiopi-plugin-install@<id>.service`), then starts it. Uninstalling stops
it, runs `uninstall.sh`, and deletes its settings, secrets and data folder.
A plugin with `disclaimer: true` (Soulseek) is installed only with the body
`{"accept_disclaimer": true}`, sent once the user accepted its disclaimer
(`disclaimer.title` / `disclaimer.body` in its `strings`); otherwise `422
disclaimer_not_accepted`. WebSocket: `plugins.install` with the `id` (and
`accept_disclaimer`), `plugins.uninstall` with the `id`.

## On and off

`POST /plugins/{id}/enable`, `/disable` turn an installed plugin on or off
and answer with it. Off, its program stops and it's no longer a source
(`status` `disabled`); it stays installed with its settings, and stays off
after a restart. WebSocket: `plugins.enable`, `plugins.disable` with the
`id`.

```sh
curl -X POST http://audiopi.local/api/v1/plugins/airplay/disable
```

## Settings

`PATCH /plugins/{id}/settings` with `{"<key>": value}` for keys the manifest
declares: `true`/`false` for a switch, a string otherwise, one of its
`choices` for a choice. `null` resets one, or removes a secret. All or
nothing; the plugin gets its new settings at once. WebSocket:
`plugins.settings` with `id` and `values`.

```sh
curl -X PATCH http://audiopi.local/api/v1/plugins/bluetooth/settings -d '{"mode": "send"}'
curl -X PATCH http://audiopi.local/api/v1/plugins/bluetooth/settings -d '{"enabled": false}'
```

## Actions

`POST /plugins/{id}/actions/{action}` presses a button: one of its `actions`
(for its view's `input`, with `{"value": "…"}`), or of its items'
`item_actions` with `{"item": "<item id>"}`. Answers with what the plugin
returns. WebSocket: `plugins.action` with `id`, `action`, `params`.

```sh
curl -X POST http://audiopi.local/api/v1/plugins/bluetooth/actions/pair
curl -X POST http://audiopi.local/api/v1/plugins/bluetooth/actions/forget \
  -d '{"item": "AA:BB:CC:DD:EE:FF"}'
```

## Endpoints

<ApiOperations tag="plugins" />
