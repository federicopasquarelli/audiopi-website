# Player

The player owns the queue; the audio engine only plays a window of it. Every command
answers with the new `PlayerState`, and the same state is pushed on the
`player` topic.

There's a player per device: the device's own, and one for each phone
that plays on itself (see [Playing on a phone](#playing-on-a-phone)).
Every player and queue route, reads included, takes `?player=`. Left out
(or `device`), it's the device's player; a phone's own id, that phone's
player. Over the WebSocket, `player` goes next to the command:

```json
{ "id": 9, "op": "command", "player": "5f0c…", "command": { "name": "player.pause" } }
```

Only the phone app sends it, with its own id: every other client controls
the device's player.

## PlayerState

| Field | |
|---|---|
| `status` | `play` / `pause` / `stop` |
| `current` | The current `QueueItem` (or the receiver's track), `null` when none |
| `position_ms`, `position_ts` | Position, and when it was true. While playing: `position_ms + (now − position_ts)` |
| `format` | What the output runs at: `codec` (`null` when the source doesn't know), `sample_rate`, `bits`, `channels` |
| `volume`, `mute` | 0–100, kept while muted |
| `volume_fixed` | Direct output (`audio.direct`) holds the volume at 100: hide the volume controls; `player.volume` and `player.mute` are refused |
| `bitperfect` | With direct output: `true` when the sound card runs at the track's rate and channels in a format that holds its bits (at most 24), `false` when it's converted. `null` without direct output, for about 1.5 s after the format changes or playing starts, while a receiver plays by itself, or when the card can't be read |
| `shuffle`, `repeat` | `repeat`: `off` / `all` / `one` |
| `stop_after_current` | Stops when the current item ends |
| `has_previous`, `has_next`, `can_seek` | What the controls can do now |
| `available` | The audio engine is connected (a phone's player: the phone is connected) |
| `source` | Who's playing: the receiver holding the output, else the current item's source |
| `external` | A receiver holds the output |

## Transport

| Call | Body | WebSocket |
|---|---|---|
| `POST /player/play` | – (resumes when paused) | `player.play` |
| `POST /player/pause`, `/toggle`, `/stop`, `/next` | – | `player.pause`… |
| `POST /player/previous` | – (restarts the track after 3 s, else the previous item) | `player.previous` |
| `POST /player/seek` | `{"position_ms": 93000}` or `{"delta_ms": -15000}` | `player.seek` |
| `PUT /player/shuffle` | `{"on": true}` | `player.shuffle` |
| `PUT /player/repeat` | `{"mode": "off" \| "all" \| "one"}` | `player.repeat` |
| `PUT /player/stop_after_current` | `{"on": true}` | `player.stop_after_current` |
| `PUT /player/volume` | `{"volume": 40}` or `{"delta": -2}` | `player.volume` |
| `PUT /player/mute` | `{"on": true}` (the level is kept) | `player.mute` |
| `POST /player/transfer` | `{"to": "device" \| "<phone id>"}`: send the queue from the player addressed to `to` ([below](#sending-the-queue)) | `player.transfer` |

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | A bad query |
| 404 | `not_found` | Nothing to play behind the URIs, an unknown queue item, or an unknown `player` (also a phone that hasn't connected since the device started) |
| 409 | `queue_empty` | Play with nothing in the queue |
| 409 | `nothing_playable` | No queue item can be played |
| 409 | `not_seekable` | Seek while what plays can't seek (a stream) |
| 409 | `volume_fixed` | Volume or mute while direct output holds the volume |
| 409 | `phone_not_connected` | `player.transfer` to a phone whose engine socket isn't open |
| 422 | `bad_request` | A body of the wrong shape |
| 422 | `invalid_params` | `player.transfer` between two phones |
| 503 | `player_unavailable` | The audio engine isn't connected to PipeWire (a phone's player: the phone isn't) |
| 503 | `source_unavailable` | The receiver holding the output doesn't support that control |

## Receivers

A receiver (Spotify Connect, AirPlay, Bluetooth) that starts playing takes
the output: the queue pauses and is kept, `external` is `true`, and
`current`, the position, `volume`, `shuffle`, `repeat`, `has_previous` /
`has_next` and `can_seek` are the receiver's. Transport, seek, volume, mute,
shuffle and repeat commands then go to it. Playing something from AudioPi
(`queue.replace`, `queue.jump`…) takes the output back; editing the queue
doesn't. See [Hand-over](../../concepts/arbitration.md).

| Receiver | Controls from AudioPi |
|---|---|
| `spotify` | Play, pause, next, previous, seek, volume, shuffle, repeat |
| `airplay` | Pause only (pauses the sender, or ends the session); the rest are `503 source_unavailable`. The sender's level becomes AudioPi's `volume` |
| `bluetooth` | Play, pause, next, previous (AVRCP); absolute volume both ways; no seek, shuffle or repeat. `current.uri` is `bluetooth:<address>` |

## Playing on a phone

The phone app can play on the phone itself, with a player of its own on
the device: its own queue, play order, position, shuffle, repeat, undo and
volume. The device keeps it, tells the phone what to play over the engine
socket ([WebSocket → The engine socket](../websocket.md#the-engine-socket)),
and the phone fetches the audio from the device, so pause and seek pressed
on the phone are heard at once.

- A phone's player is loaded when the phone connects to the engine socket,
  `GET /api/v1/player/engine`, and is saved on the device until the phone
  is forgotten. A saved queue is checked against the library again when
  it's loaded: items that left it are dropped.
- Its id is the phone app's own install id, and it's the key to that
  player: only that phone uses it, and the API never shows it (not in
  `/phones`, not in any event). Its state is on the topics `player:<id>`
  and `queue:<id>`, with the same events as `player` and `queue`.
- Receivers (Spotify, AirPlay, Bluetooth, a cast) take the device's output
  only. A phone playing on itself carries on.
- A phone that closes its socket, or isn't back within 30 s, leaves its
  player paused where it was. The device's player isn't touched.
- Items the phone can't play are skipped (`player.skipped` on its
  `player:<id>`, with the reason). The system's notifications follow the
  device's player only.
- At most 8 phones are known: a ninth new one's engine socket is closed
  with `too_many_phones` until one is forgotten.

### Sending the queue

`POST /player/transfer?player=<from>` with `{"to"}` (WebSocket
`player.transfer`, `from` being the command's `player`) sends the queue
from one player to another: its items, play order, current item, the
second it's at, shuffle, repeat and stop after current. The volume isn't
sent (the room's and the phone's are different).

- The player it came from pauses. `to` goes on playing if it was playing,
  else waits paused there. `to`'s queue before goes into its undo
  (`queue.undo` brings it back).
- The two are always the device and a phone, either way:
  `422 invalid_params` between two phones. The same player twice does
  nothing.
- `to` must be able to play now: the device always, a phone only while its
  engine socket is open (`409 phone_not_connected`; it's not
  `not_connected`, which a client reads as its own WebSocket dropping).
- It returns `to`'s `PlayerState`.
- A queue sent onto the device while it plays another sender's queue is
  followed by `player.taken_over` on the `player` topic (`TakenOver`: the
  phone's `name`), and the `player_taken_over`
  [notification](./notifications.md).

The app's *This phone* is the same, from the device to the phone, done by
the engine socket's `hello` with `take`. Going back is `player.transfer`
with `to: "device"` and the phone's id as `player`.

```sh
# The device's queue to a phone (the phone's engine socket must be open)
curl -X POST http://audiopi.local/api/v1/player/transfer -d '{"to": "5f0c…"}'
```

### Media for the phone

The phone fetches each track from the device, at
`GET /api/v1/player/media/{token}`, with a token from the engine socket
(each phone's last four are kept, and always its current and next
track's; a forgotten phone's stop working). A
file is served with HTTP Range, and only from inside a library root. A service's
stream is fetched by the device and passed through: the phone's `Range` is
forwarded, and the source's status and lengths come back as they are.

| Status | `code` | When |
|---|---|---|
| 404 | `not_found` | An unknown or expired token, or a forgotten phone's |
| 415 | `unsupported_media` | A live HLS stream (the phone skips it) |
| 502 | `upstream_failed` | The source's server failed |

## Phones

`GET /phones` → `PhonesState`: `{phones: [{handle, name, connected,
last_seen_ms, push}]}`, the phones known, most recently seen first, for
Settings. `handle` is made by the device to name a phone here, never the
phone's own id, and nothing about what a phone plays is in it. `push` says
whether its app registered for push notifications. It's pushed on the
`phones` topic (`phones.changed`) when a phone is added, forgotten,
connects or goes, or its push registration changes.

`PUT /phones/push` (WebSocket `phone.push`) is the phone app registering
for push notifications: `{"id", "token", "name", "lang"}`, its own id (the
engine socket's), its Firebase Cloud Messaging token, its name for Settings
(blank keeps the one it has) and the app's language (`it`, `pt-BR`), which
the pushes are written in. `"token": null` stops them; the phone stays
known. A phone not known yet is added, even if it never played (at most 8:
`409 too_many_phones`). The token is never shown, and forgetting the phone
drops it. It returns the `PhonesState`; `404 not_found` for an id that
can't be a phone's, `422 invalid_params` for a token that can't be one.
Each new notification is then pushed to it
([Push notifications](../../development/push-relay.md)).

`DELETE /phones/{handle}` (WebSocket `phone.forget`, `{"handle"}`) forgets
a phone: its player stops, its saved queue is deleted, its media tokens
stop working and its engine socket, if open, is told `release`. It returns
the `PhonesState` left, or `404 not_found` for an unknown handle. Its
push token goes with it.

```sh
curl http://audiopi.local/api/v1/phones
curl -X DELETE http://audiopi.local/api/v1/phones/3f9a0c1d2b4e5f60
```

## Endpoints

<ApiSpec :tags="['player', 'phones']" />
