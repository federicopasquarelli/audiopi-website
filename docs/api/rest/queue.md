# Queue

Every queue route, reads included, takes `?player=` as the
[player's](./player.md) do: left out, the device's queue; a phone's own id,
that phone's own queue (pushed on `queue:<id>`).

`GET /queue` → `QueueView`: the queue without its items. `version`
(increases with every change), `total` (items), `current` (play-order
position of the current item; the ones before it have played) and
`current_item`, `shuffle`, `repeat`, `duration_ms` (every item),
`upcoming_ms` (the items after the current one, unplayable ones left out),
`unplayable` (how many) and `sources` (each source once). Every queue command
returns it, and `queue.changed` pushes it.

`GET /queue/items?offset=0&limit=50` → `QueuePage`: `{items, total, offset,
version}`, the items in play order (with shuffle on, the shuffled order).
`offset` is a play-order position, `limit` 1–500 (default 50). Keep the pages
you loaded while `queue.changed` brings their `version`; load them again when
it brings another. Each `QueueItem` has its own `id` (the same track can be
queued twice), its `uri` and `source`, what to show (`title`, `artist`,
`album`, `track_no`, `year`, `duration_ms`, 0 when unknown or endless, `art`,
`format`), and `unplayable`.

```sh
# What plays after the current item
curl http://audiopi.local/api/v1/queue                       # "current": 4
curl 'http://audiopi.local/api/v1/queue/items?offset=5&limit=50'
```

## Changing the queue

`items` are URIs of any source: items (`local:track/12`) or nodes
(`local:album/3`, a folder, `local:playlist/7`), which the device expands
into their items in play order. URIs that name nothing playable are left out;
if nothing is left, `404 not_found`.

| Call | Body | WebSocket |
|---|---|---|
| `POST /queue/replace` | `{"items": [uri…], "start": 0, "shuffle": false, "play": true}`: Play, Shuffle play, Play from here. `start` is an index in the expanded items; left out, the first (or with `shuffle`, a random one) | `queue.replace` |
| `POST /queue/add` | `{"items": [uri…], "position": "end" \| "next"}`; starts playing if the queue was empty. Nothing goes in twice: repeats among those given are left out, and so are items already in the queue (played ones too); with `next` those move up to play next, except the current item. Returns the `QueueView` plus the counts `added`, `moved` and `duplicates` (left out) | `queue.add` |
| `POST /queue/undo` | – restores the queue before the last replace, once | `queue.undo` |
| `POST /queue/jump` | `{"id"}`: play this item | `queue.jump` |
| `POST /queue/move` | `{"from", "to"}`: play-order positions | `queue.move` |
| `POST /queue/remove` | `{"ids": […]}`; removing the current item moves on | `queue.remove` |
| `POST /queue/clear` | `{"keep_current": true}` | `queue.clear` |
| `POST /queue/save` | `{"name"}`: a new playlist of every item, in play order; `201` with the `PlaylistSummary`, `409 queue_empty` | `queue.save` |

```sh
# Play from the 4th track of a folder, mixed with a SoundCloud track next
curl -X POST http://audiopi.local/api/v1/queue/replace \
  -d '{"items": ["local:folder/data/music/Jazz"], "start": 3}'
curl -X POST http://audiopi.local/api/v1/queue/add \
  -d '{"items": ["soundcloud:tracks:123"], "position": "next"}'
```

## Playing items

Each item is resolved by its source right before it plays. An item that
can't be resolved is marked `unplayable` and skipped; one `player.skipped`
(`Skipped`: the item `ids`, the first one's `title`, the `reason`) covers a
run of skipped items. An item its source says no longer exists leaves the
queue.

## Persistence

The queue is saved to `/data/state/queue.json` when it changes; position and
volume to `/data/state/playback.json`. After a restart the player is paused
at the saved position (playing, with `playback.resume`).

A phone's own queue is saved the same way, in `/data/state/phones/<id>/`,
until the phone is forgotten. It's described again when the phone connects:
items that left the library are dropped, the rest show their tags now. A
reset of the library index empties the phones' saved queues.

## Endpoints

<ApiOperations tag="queue" />
