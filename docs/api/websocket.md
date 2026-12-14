# WebSocket

The WebSocket carries events and snapshots, and accepts the same commands
as REST, with the same names, parameters, results and error codes, because
both run the same code. Reads stay on REST.

## Connecting

```
GET /api/v1/ws   (Upgrade: websocket)
```

- Origin check: a handshake whose `Origin` doesn't name the same host as
  `Host` gets HTTP 403 (`cross_origin`). Clients that send no `Origin`
  (apctl, scripts) are allowed, and so are the
  [phone app](../development/phone-app.md)'s pages (`http://localhost`,
  `https://localhost`, `capacitor://localhost`).
- Auth: none yet (open on the LAN).
- Framing: one JSON object per text frame, UTF-8.

## The envelope

Every message from the server:

```json
{ "seq": 1042, "ts": 1792000000000, "type": "player.state", "data": { } }
```

| Field | Meaning |
|---|---|
| `seq` | Per-connection counter, starting at 1 with `hello`, +1 per message, no gaps. A gap means the client missed something |
| `ts` | When the event was produced (Unix epoch ms) |
| `type` | `<topic>.<event>`, or `hello` / `ack` / `error` / `resync` |
| `data` | The payload; its shape depends on `type` |

Clients must ignore unknown `type`s and unknown fields.

## hello

The first message:

```json
{ "seq": 1, "ts": 1792000000000, "type": "hello", "data": { "api": 1, "version": "0.1.0", "name": "Living room" } }
```

## Client operations

```json
{ "id": 1, "op": "subscribe",   "topics": ["player", "queue"] }
{ "id": 2, "op": "unsubscribe", "topics": ["queue"] }
{ "id": 3, "op": "ping" }
{ "id": 4, "op": "command", "command": { "name": "player.volume", "params": { "volume": 40 } } }
```

`id` is the client's, echoed in the reply:

| Reply | When |
|---|---|
| `{"type": "ack", "data": {"id": 1}}` | It succeeded. For a command, `data.result` is what the REST route returns |
| `{"type": "error", "data": {"id": 1, "code": "…", "message": "…"}}` | It failed; nothing was applied |

| `code` | Meaning |
|---|---|
| `bad_request` | Not JSON, unknown `op`, missing fields, or an unknown command. `id` is `null` if the message couldn't be parsed at all |
| `unknown_topic` | A topic in `subscribe` doesn't exist. None of that request's topics are subscribed |
| any REST code | A command's own errors, as its REST route reports them |

## Subscriptions and snapshots

- Until it subscribes, a connection receives only `hello` and `system`
  events (`settings.changed`).
- On `subscribe`, the server sends the `ack`, then a snapshot of each newly
  subscribed topic (the events that describe its current state), then live
  events.
- Subscribing to a topic already subscribed sends only the `ack`.
- A client that reconnects just resubscribes and gets fresh snapshots: there's
  no server-side replay.

## resync

A client that falls too far behind gets:

```json
{ "type": "resync", "data": { "topics": ["player", "queue"] } }
```

followed by fresh snapshots of those topics. Replace your state for them.
`seq` stays gapless.

## Topics

| Topic | Events | Snapshot |
|---|---|---|
| `system` | `settings.changed` (the full `Settings`) | – (always delivered) |
| `player` | The device's player. `player.state` (`PlayerState`): once per change, after it took place, with the position of what plays; nothing while nothing changes. A position within 1 s of the interpolated one isn't a change; a seek always is. `player.skipped` (`Skipped`): items their sources couldn't play. `player.taken_over` (`TakenOver`: `name`): a phone sent its queue onto the device while it played another sender's; `queue.undo` brings that one back | `player.state` |
| `queue` | The device's queue. `queue.changed` (`QueueView`: the queue without its items; they're paged from `GET /queue/items`, reloaded when the `version` changes), `queue.ended` (`QueueEnded`: `total`; it played to its end by itself, not on stop) | `queue.changed` |
| `player:<id>`, `queue:<id>` | A phone's own player and queue (`<id>`: the phone's own id, used by that phone only): the same events as `player` (but `player.taken_over`) and `queue`. Empty until the phone has connected since the device started | `player.state`, `queue.changed` |
| `phones` | `phones.changed` (`PhonesState`: each phone's `handle`, `name`, `connected`, `last_seen_ms`, `push`; never a phone's own id nor its push token), when a phone is added, forgotten, connects or goes, or its push registration changes | `phones.changed` |
| `library` | `library.scan` (`ScanStatus`, at most every 250 ms while scanning, and at the end), `library.changed` (`LibraryStats`, after a scan or tag edit changed tracks), `library.played` (`Played`), `library.history` (`HistoryPruned`), `library.playlist` (`PlaylistChanged`; `playlist` is `null` once deleted), `library.artist` (`ArtistImage`: an artist's picture set or cleared) | `library.scan` |
| `cover` | `cover.palette` (`CoverPalette`: `art` and six `#rrggbb` `colors`, or `null`), when the playing track's cover URL changes, any source | the latest |
| `lyrics` | `lyrics.changed` (`TrackLyrics`: `uri`, `status` (`off`, `found`, `not_found`, `failed`), `provider`, `synced` (`{time_ms, text}[]`), `plain`), once per track with its answer, again only if the answer changes, any source | the latest |
| `network` | `network.state` (the whole `NetworkState`) | `network.state` |
| `audio` | `audio.state` (the whole `AudioState`) | `audio.state` |
| `sources` | `sources.changed` (`SourceInfo[]`) | `sources.changed` |
| `plugins` | `plugins.changed` (`PluginInfo[]`) | `plugins.changed` |
| `notifications` | `notifications.state` (`NotificationsState`: `total` and `unread`, after every change on any client), `notification.added` (`Notification`, as it's posted), `notifications.kinds` (`NotificationKindList`: every kind that can be posted, each `enabled` or not; again when a plugin comes or goes or the setting changes). [Notifications](./rest/notifications.md) | `notifications.state`, `notifications.kinds` |
| `plugin:<id>` | `plugin.live` (`PluginLive`: a plugin's live values, `sections` of labelled, typed `facts`), only for plugins with `live` in their manifest. The plugin measures only while some client is subscribed: subscribe while its page is open | the latest |

Planned topics (`downloads`, `import`, `search:<id>`…) register when their
modules land. Topic families take a suffix, such as `plugin:<id>` or
`player:<id>`.

## Why there are no position ticks

`player.state` carries `position_ms` and `position_ts`. While playing,
the position now is `position_ms + (now − position_ts)`. Nothing is sent
while nothing changes, so traffic and CPU stay near zero during playback.
When the engine's position drifts more than 1 s from the interpolated one (or
someone seeks), a new `player.state` brings clients back in step.

## Commands

Every command, its parameters, and its REST route: [Commands](./commands.md).
The web app sends player, queue and network commands over the socket, for
lower latency while dragging the volume or seek bar.

## The engine socket

`GET /api/v1/player/engine` is a second WebSocket, for a phone playing its
own player ([Player → Playing on a phone](./rest/player.md#playing-on-a-phone)),
not for clients. There's no envelope: one JSON object per text frame, each
with a `type`. The schemas are `FromPhone`, `ToPhone` and `PhoneReport`.
The first frame must be `hello`. Anything else closes the socket (close
code 1008, reason `hello_first`), and so do an `id` that can't be a
phone's (letters, digits and `-`, at most 64: `bad_id`) and a new phone
past the 8 a device keeps (`too_many_phones`).

From the phone:

| `type` | Fields | Meaning |
|---|---|---|
| `hello` | `id` (the same for an install), `name`, `take`, `state` | First message. Loads (or creates) the phone's own player, by `id`, and attaches the socket to it (another socket of the same phone still open gets `release`). `take: true`: send me the device's queue (`player.transfer` from the device to this phone, once the socket is attached). `take: false`: play on with my own player's queue, e.g. coming back after the socket dropped, with what it's doing |
| `status` | `current`, `status`, `position_ms`, `volume` | What it does now, on each change, not periodically |
| `advanced` | `current` | The preloaded next track started |
| `ended` | `current` | The track ended with nothing preloaded |
| `error` | `item`, `reason` | It can't play `item`: the current one is skipped, a preloaded one dropped |

To the phone (tokens are fetched at `GET /api/v1/player/media/{token}`):

| `type` | Fields | Meaning |
|---|---|---|
| `play` | `current`, `next`, `start_ms`, `volume` | Load and play, preloading `next`. `start_ms` is `null` for the start, or live |
| `set_next` | `next` | Replace the preloaded track (`null`: stop after this one) |
| `pause`, `resume`, `stop` | `fade_ms` | Fade, then do it |
| `seek` | `position_ms` | |
| `volume` | `volume` | 0–100: the player's volume, not the phone's media volume |
| `go_on` | – | After a `hello` without `take`: what it plays is right |
| `release` | – | Stop and let go: another socket of the same phone took over, or the phone was forgotten |

```json
{ "type": "hello", "id": "5f0c…", "name": "Pixel 8", "take": true, "state": null }
{ "type": "play", "current": "9ad2…", "next": "11fe…", "start_ms": 93000, "volume": 40 }
{ "type": "status", "current": "9ad2…", "status": "pause", "position_ms": 95120, "volume": 40 }
```

Dropping the socket doesn't stop the phone: it plays on and connects again
with `take: false` and its `state` (`status: stop` once a track ended with
nothing after it). The device takes what the phone did meanwhile (moved
on, paused itself, finished), then answers `go_on` on the same item,
followed by anything the phone missed (`set_next`, `seek`, `volume`), or
sends the state it should have (`play`, then `pause` when it was paused
meanwhile from another client). The device pings every 10 s and drops a
socket it hasn't heard from in 25 s, so a phone that left the network is
noticed; the phone should ping too. A phone that closes the
socket cleanly, or isn't back within 30 s, is gone: its player pauses where
it was and waits on the device for the phone's next `hello`, which gets the
track loaded and paused (or, with a `state`, what it missed).
