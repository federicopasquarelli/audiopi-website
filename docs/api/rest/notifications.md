# Notifications

Notifications are what the system and plugins posted for the user: one list
on the device, the newest 200, shared by every client (read on one, read on
all). They're live on the `notifications` WebSocket topic: `notifications.state` (how many, how
many unread), `notification.added` (each new one) and `notifications.kinds`
(the kinds that can be posted, each on or off).

## A notification

```json
{
  "id": 42, "plugin": null, "key": "library_scan_finished", "kind": "library_scan",
  "params": { "added": "12", "updated": "0", "removed": "1", "unreadable": "0", "tracks": "5120" },
  "level": "success", "link": "/settings/library", "read": false, "created_ms": 1795000000000
}
```

It holds no text: `key` names it and `params` (all strings) fill its
`{placeholders}`, so each client writes it in its own language. The
system's texts are the client's own; a plugin's are in its manifest's
strings, `note.<key>.title` and `.body` (`plugin` says whose). `level` is
`info`, `success`, `warning` or `error`; `link` is a path of the app, or
`null`.

## Kinds

Every notification is of a kind its poster declared: the system's (below),
or a plugin's (its manifest's `[[notifications]]`). `GET
/notifications/kinds` lists them all, the system's first, each with `id`
(its name in the setting), `plugin`, `kind`, `default` and `enabled`. The
user turns them on or off with the `notifications.kinds` setting, merged
kind by kind; `null` puts one back to its default:

```sh
curl -X PATCH http://audiopi.local/api/v1/settings \
  -H 'Content-Type: application/json' \
  -d '{"notifications": {"kinds": {"queue_changed": true, "soulseek.search_finished": null}}}'
```

A notification of a kind that's off isn't posted; one of a kind its poster
didn't declare is refused.

| System kind | Default | Keys and params |
|---|---|---|
| `library_scan` | on | `library_scan_finished`, `library_scan_unreadable` (`added`, `updated`, `removed`, `unreadable`, `tracks`), `library_scan_failed` (`error`) |
| `queue_finished` | on | `queue_finished` (`tracks`): the queue played to its end by itself (`queue.ended`) |
| `queue_changed` | off | `queue_changed` (`tracks`): items or their order changed, 3 s after a burst of changes ends |
| `tracks_skipped` | on | `track_skipped`, `tracks_skipped` (`title` of the first, `reason`, `count`) |
| `player_taken_over` | on | `player_taken_over` (`name`, the phone's; `device`, the device's name), or `player_taken_over_unnamed` (`device`) when the phone has no name: a phone sent its queue onto the device while it played another sender's (`player.taken_over`). `queue.undo` brings the replaced queue back |
| `plugin_installed` | on | `plugin_installed` (`plugin`, its name) |
| `plugin_failed` | on | `plugin_install_failed`, `plugin_uninstall_failed`, `plugin_apply_failed`, `plugin_stopped` (`plugin`, `error`) |
| `settings_reset` | on | `settings_reset` (`file`, where the unreadable settings file was moved; `reason`) |

## Reading and clearing

`POST /notifications/read` and `/delete` take `{"ids": [3, 4]}`, or `{}`
for every one, and return the new `NotificationsState`. Over the WebSocket
they're the commands `notifications.read` and `notifications.delete`.

## Endpoints

<ApiOperations tag="notifications" />
