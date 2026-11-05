# API quickstart

Five minutes from nothing to a client that plays an album and follows the
player live. Replace `audiopi.local` with your device (or `localhost:7680`
in the dev stack).

## 1. Say hello

```sh
curl http://audiopi.local/api/v1/system
```

```json
{ "name": "Living room", "version": "0.1.0", "api": 1, "uptime_ms": 2792 }
```

## 2. Find something to play

```sh
curl 'http://audiopi.local/api/v1/library/albums?sort=added&limit=3'
```

```json
{
  "items": [
    { "id": 3, "uri": "local:album/3", "title": "Dummy", "artist": "Portishead", "year": 1994,
      "genre": "Trip hop", "track_count": 11, "duration_ms": 2940000,
      "art": "/api/v1/library/albums/3/art?size=small" }
  ],
  "total": 412,
  "offset": 0
}
```

Everything in the library has a `uri`. That's what the queue takes.

## 3. Play it

::: code-tabs
@tab curl

```sh
curl -X POST http://audiopi.local/api/v1/queue/replace \
  -H 'Content-Type: application/json' \
  -d '{"items": ["local:album/3"], "shuffle": false, "play": true}'
```

@tab apctl

```sh
apctl cmd queue.replace '{"items": ["local:album/3"]}'
```

@tab WebSocket

```json
{ "id": 2, "op": "command",
  "command": { "name": "queue.replace", "params": { "items": ["local:album/3"] } } }
```

:::

The answer is the new queue (`QueueView`). The same state is pushed to every
subscribed client.

## 4. Control it

```sh
curl -X POST http://audiopi.local/api/v1/player/toggle
curl -X PUT  http://audiopi.local/api/v1/player/volume -d '{"delta": -5}'
curl -X POST http://audiopi.local/api/v1/player/seek   -d '{"position_ms": 60000}'
curl -X POST http://audiopi.local/api/v1/player/next
```

## 5. Follow it live

::: code-tabs
@tab JavaScript

```js
const ws = new WebSocket('ws://audiopi.local/api/v1/ws')
let lastSeq = 0
let state = null

ws.onopen = () => {
  ws.send(JSON.stringify({ id: 1, op: 'subscribe', topics: ['player', 'queue'] }))
}

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data)
  if (msg.seq !== lastSeq + 1) {
    // A gap: we missed something. Reconnect and resubscribe for fresh snapshots.
    ws.close()
    return
  }
  lastSeq = msg.seq
  if (msg.type === 'player.state') state = msg.data
}

// The position, interpolated: no per-second ticks are sent.
function positionMs() {
  if (!state) return 0
  if (state.status !== 'play') return state.position_ms
  return state.position_ms + (Date.now() - state.position_ts)
}
```

@tab Python

```python
import json, time
from websockets.sync.client import connect   # pip install websockets

with connect("ws://audiopi.local/api/v1/ws") as ws:
    ws.send(json.dumps({"id": 1, "op": "subscribe", "topics": ["player"]}))
    for raw in ws:
        msg = json.loads(raw)
        if msg["type"] == "player.state":
            s = msg["data"]
            track = (s.get("current") or {}).get("title")
            print(s["status"], track, s["volume"])
```

@tab apctl

```sh
apctl watch player queue
```

:::

You'll get `hello`, then the `ack` of your subscribe, then a **snapshot** of
each topic (a `player.state` and a `queue.changed`), then one event per
change.

## 6. Use the typed client (TypeScript)

The web app's own client, `@audiopi/api` (`ui/packages/api`), is openapi-fetch
over types generated from the spec, plus a WebSocket client that checks
`seq` and resubscribes:

```ts
import { api, Socket, socketUrl } from '@audiopi/api'

const { data, error } = await api.GET('/api/v1/library/albums', {
  params: { query: { sort: 'added', limit: 10 } },
})
if (data) console.log(data.items.map((a) => a.title))
```

## Next

- [WebSocket](./websocket.md): the envelope, snapshots, resync.
- [Commands](./commands.md): every command and its REST route.
- [Reference](./reference.md): every endpoint, generated from the spec.
