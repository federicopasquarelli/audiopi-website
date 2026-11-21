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

## Listening in a browser

`GET /player/stream` is what the device plays, as one endless WAV stream
(uncompressed PCM, 48 kHz/24-bit stereo, about 2.3 Mbit/s), for an
`<audio>` element:

```html
<audio src="http://audiopi.local:7680/api/v1/player/stream" autoplay></audio>
```

- While any stream is open the device's speakers are silent, and
  `volume` / `mute` apply to the stream. They come back 3 s after the last
  one closes.
- The response starts at once. Audio follows once MPD has played something
  since it started. The stream ends if its format changes; open a new one.
- Only what MPD plays is in it: the queue, and casts played through
  AudioPi's player. Spotify, AirPlay and Bluetooth stay on the speakers.
- The browser buffers a second or more, so the sound lags the controls.
- `503 stream_unavailable`: the audio engine has no browser stream. There's
  no WebSocket command for it.

## Endpoints

<ApiOperations tag="player" />
