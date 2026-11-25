# Player

The player owns the queue; MPD only plays a window of it. Every command
answers with the new `PlayerState`, and the same state is pushed on the
`player` topic.

## PlayerState

| Field | |
|---|---|
| `status` | `play` / `pause` / `stop` |
| `current` | The current `QueueItem` (or the receiver's track), `null` when none |
| `position_ms`, `position_ts` | Position, and when it was true. While playing: `position_ms + (now − position_ts)` |
| `format` | What the output runs at: `codec` (`null` when the source doesn't know), `sample_rate`, `bits`, `channels` |
| `volume`, `mute` | 0–100, kept while muted |
| `shuffle`, `repeat` | `repeat`: `off` / `all` / `one` |
| `stop_after_current` | Stops when the current item ends |
| `has_previous`, `has_next`, `can_seek` | What the controls can do now |
| `available` | MPD is connected |
| `source` | Who's playing: the receiver holding the output, else the current item's source |
| `external` | A receiver holds the output |
| `phone` | The phone playing the queue (its name), `null` while the device plays it |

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
| `PUT /player/output` | `{"output": "device"}`: back to the device's speakers from a phone, going on where it was | `player.output` |

| Status | `code` | When |
|---|---|---|
| 404 | `not_found` | Nothing to play behind the URIs, or an unknown queue item |
| 409 | `queue_empty` | Play with nothing in the queue |
| 409 | `nothing_playable` | No queue item can be played |
| 422 | `bad_request` | A body of the wrong shape |
| 503 | `player_unavailable` | MPD isn't connected |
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

The phone app can play the queue itself. The device's player keeps the
queue and the controls, and the phone plays what it's told, so pause and
seek pressed on the phone are heard at once.

- A phone takes the queue by connecting to the engine socket,
  `GET /api/v1/player/engine`, with `take` (see
  [WebSocket → The engine socket](../websocket.md#the-engine-socket)).
  MPD stops first and the phone goes on where the device was. `phone` in
  `PlayerState` is its name meanwhile.
- `player.output` takes it back to the speakers.
- A receiver taking the output takes it from the phone too.
- A phone that closes its socket, or isn't back within 30 s, leaves the
  queue on the device, stopped where it was.
- Items the phone can't play are skipped (`player.skipped`, with the
  reason).

The phone fetches each track from the device, at
`GET /api/v1/player/media/{token}`, with a token from the engine socket
(the last four are kept, and always the current and next track's). A
file is served with HTTP Range, and only from inside a library root. A service's
stream is fetched by the device and passed through: the phone's `Range` is
forwarded, and the source's status and lengths come back as they are.

| Status | `code` | When |
|---|---|---|
| 404 | `not_found` | An unknown or expired token |
| 415 | `unsupported_media` | A live HLS stream (the phone skips it) |
| 502 | `upstream_failed` | The source's server failed |

`GET /api/v1/player/stream`, the device's output as one endless WAV
stream, is still there for API clients. The web app no longer uses it.

## Endpoints

<ApiOperations tag="player" />
