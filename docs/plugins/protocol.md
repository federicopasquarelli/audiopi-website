# Reference: the Source Plugin Protocol

This is version 1. Messages are JSON, one object per line, in both
directions, over the Unix socket in `AUDIOPI_PLUGIN_SOCKET`. The Rust types live in `ap_plugin_sdk::protocol`;
the payload types are `ap-source`'s. A plugin in another language can speak
this directly, though the tooling (`dev.sh`, `deploy`) builds Cargo crates, so
Rust is the supported path today.

## audiopid → plugin: requests

```json
{"id": 1, "call": "configure", "config": {"device_name": "Kitchen", "settings": {"quality": "high"}, "secrets": {"api_key": "…"}}}
{"id": 2, "call": "browse", "node": null, "offset": 0, "limit": 50}
{"id": 3, "call": "expand", "uris": ["myradio:jazz"]}
{"id": 7, "call": "search", "query": "jazz", "kind": "station", "offset": 0, "limit": 50}
{"id": 4, "call": "resolve", "uri": "myradio:jazz"}
{"id": 0, "call": "started", "uri": "myradio:jazz"}
{"id": 8, "call": "lyrics", "query": {"uri": "local:track/7", "title": "Song", "artist": "Someone", "album": null, "duration_ms": 200000}}
{"id": 0, "call": "now_playing", "playing": {"status": "playing", "source": "local", "item": {"uri": "local:track/7", "title": "Song", "artist": "Someone", "album": "Album", "track_no": 3, "year": 1999, "duration_ms": 200000, "art": null, "format": "flac"}, "position_ms": 93000, "position_ts": 1763140000000, "volume": 40, "mute": false, "shuffle": false, "repeat": "off"}}
{"id": 5, "call": "control", "control": {"type": "seek", "value": 93000}}
{"id": 6, "call": "action", "name": "forget", "params": {"item": "phone-1"}}
{"id": 0, "call": "watch", "watching": true}
```

| Call | Reply `result` |
|---|---|
| `configure` | `null`. Always the first call, repeated on every change |
| `browse` | `NodePage` `{title, playable, items: Node[], total, offset}`. `total` may be a lower bound (one more than given so far while there are more) |
| `search` | `NodePage`, as `browse` (capability `search`); with `kind` (left out: none), only nodes of that kind |
| `expand` | `Item[]` |
| `resolve` | `Playable`: `{"type": "url", "value": "<path or http(s) URL>"}`, or `{"type": "hls", "value": "<playlist URL>"}` (fragmented MP4, not encrypted), or `{"type": "ranged", "value": "<file URL>"}` (fetched by byte ranges) |
| `started` | No reply expected |
| `lyrics` | `Lyrics` `{synced: [{time_ms, text}], plain}` for a track (capability `lyrics`): one of its own, or of any source if its kind is `service`. A track's own source is asked first. Error `not_found` when it has none |
| `now_playing` | No reply expected. What the player plays (capability `now_playing`), whatever its source: `status` (`playing` \| `paused` \| `stopped`), `source` (who holds the output), `item` (an `Item`, or `null`), `position_ms` at `position_ts` (add the time since while playing), `volume` (0–100, kept while muted) and `mute`, `shuffle` and `repeat` (`off` \| `all` \| `one`). Sent whenever it changes, and once when the plugin becomes ready; never periodically |
| `control` | `null`. `Control`: `play`, `pause`, `next`, `previous`, `seek` (ms), `volume` (0–100), `shuffle` (bool), `repeat` (`off` \| `all` \| `one`), `resume` |
| `action` | Any JSON |
| `watch` | No reply expected. Manifest `live`: whether some client has its page open, sent when that changes and after `configure` while one has. While watched, send `live` events; otherwise measure nothing |

## plugin → audiopid: replies

Each request gets one reply with the same `id`, with either `result` or
`error`:

```json
{"id": 4, "result": {"type": "url", "value": "https://example.com/jazz.mp3"}}
{"id": 2, "error": {"code": "not_found", "message": "not found"}}
```

Error codes: `not_found`, `unavailable` (offline, signed out) and `failed`.
Replies may come in any order: the SDK answers each call on its own task, so
a slow call doesn't hold up the others.

## plugin → audiopid: events

Sent at any time, without an `id`:

```json
{"event": "status", "data": {"state": "ready"}}
{"event": "status", "data": {"state": "unavailable", "reason": "no network"}}
{"event": "playback", "data": {"active": true, "playback": {"status": "playing", "item": {"uri": "spotify:track:…", "title": "…"}, "position_ms": 42000, "position_ts": 1792540800000, "volume": 70, "shuffle": false, "repeat": "off", "actions": {"pause": true}}}}
{"event": "view", "data": {"notice": {"key": "ready_help", "params": {"name": "Kitchen"}}, "items": []}}
{"event": "view", "data": {"notice": {"key": "sign_in_help"}, "links": [{"label": {"key": "open_sign_in"}, "url": "https://…"}], "input": {"action": "sign_in", "label": {"key": "code_label"}, "help": null}, "items": [], "actions": []}}
{"event": "removed", "data": {"uris": ["myradio:jazz"]}}
{"event": "available"}
{"event": "live", "data": {"sections": [{"title": {"key": "section.health"}, "facts": [{"label": {"key": "fact.temperature"}, "value": {"type": "celsius", "celsius": 48.3}, "warning": false}]}]}}
```

| Event | Meaning |
|---|---|
| `status` | The source status: `starting`, `ready`, `needs_auth`, `unavailable` (`reason`), `error` (`message`) |
| `playback` | A receiver's playback, and whether it's the active device |
| `view` | The card's notice, links, input, list and buttons |
| `removed` | These URIs no longer exist: the player drops them from the queue |
| `live` | Its page's live values (manifest `live`), while watched: published on the WebSocket topic `plugin:<id>` |
| `available` | Items that couldn't play may play now: a waiting queue tries again |

For logging, write to stderr; `audiopid` puts it in its log.
