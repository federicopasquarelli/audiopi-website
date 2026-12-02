# Sources

Every music input is a **source** behind one contract: the library, Spotify,
AirPlay, Bluetooth, SoundCloud, Bandcamp, and every source to come. The player, the API
and the web app know nothing about any particular one.

## Three kinds

| Kind | Who picks the music | Audio path | Examples |
|---|---|---|---|
| Catalogue | The AudioPi app: browse, search, queue | AudioPi fetches the audio and its engine plays it | The library, SoundCloud, Bandcamp; later radio, Subsonic, podcasts, CD |
| Receiver | An app on another device | The receiver's program plays into PipeWire | Spotify Connect, AirPlay, Bluetooth; later UPnP/OpenHome |
| Live | A signal on a physical input | PipeWire capture → output | Line in, S/PDIF in <Badge text="planned" type="warning" /> |

A plugin can also be a **service** (`kind = "service"`). It has no music of
its own and isn't listed under Library → Sources; it adds something to what
plays. [Lyrics](../guide/lyrics.md), the
[OLED display](../guide/oled-display.md), the
[rotary encoder](../guide/rotary-encoder.md), the
[power LED](../guide/power-led.md) and
[System information](../guide/system-info.md) are services.

## Capabilities

A source's manifest declares what it can do, and the app adapts: controls a
source doesn't support are disabled (not hidden, so the layout doesn't jump).

| Capability | Meaning |
|---|---|
| `browse` | Has a navigable catalogue |
| `search` | Answers search queries |
| `queue` | Its items can go in AudioPi's queue |
| `transport` | Play, pause, next and previous can be sent to it |
| `seek` | Its position can be changed |
| `metadata` | Reports title, artist, cover |
| `volume` | Has its own volume to keep in step |
| `auto_start` | Can start playing by itself |
| `record` | Can be recorded |
| `resume` | Can take its playback back by itself after a restart |
| `lyrics` | Finds the lyrics of its own tracks, or of any source's if it's a service |
| `now_playing` | Is told what the player plays, whatever its source: a display, a scrobbler |
| `indexed` | Describes its items from an index of its own on the device: the queue keeps only their URIs and asks it again for what to show. The library has it; not for plugins |

## URIs

Everything a source offers has a URI, `<source>[@instance]:<opaque part>`:

| URI | What |
|---|---|
| `local:track/12` | A library track |
| `local:album/3` | A library album (expands into its tracks) |
| `local:folder/Music/Pink Floyd` | A library folder, with everything below it |
| `local:playlist/7` | A playlist |
| `soundcloud:tracks:123` | A SoundCloud track |
| `bandcamp:album:3437273216:3104888983` | A Bandcamp album (its artist's id, then its own) |
| `radio:station:9617a958-0601-11e8-ae97-52543be04c81` | A radio station (its id in radio-browser.info) |
| `bluetooth:AA:BB:CC:DD:EE:FF` | The connected phone's playback |

The core routes by the prefix, so one queue can mix sources. The part after
the colon belongs to the source. Sources configured several times (two
Subsonic servers) will have an instance in the prefix: `subsonic@home:…`.

## The contract

| Call | When | Returns |
|---|---|---|
| `browse(node, offset, limit)` | The app opens the source or one of its nodes | A page of nodes |
| `search(query, offset, limit)` | The Search page | A page of nodes |
| `expand(uris)` | `queue.replace` / `queue.add` with the source's URIs | The items, in play order |
| `resolve(uri)` | Right before an item plays (every time) | A `Playable`: a file path or URL for the engine, or an HLS playlist for the stream proxy |
| `started(uri)` | An item started playing | – |
| `control(…)` | A receiver holding the output gets the app's controls | – |

The source also tells the core, whenever it likes, its status (`starting`,
`ready`, `needs_auth`, `unavailable`, `error`), its playback (a
receiver's track, position, volume and allowed actions), that items were
removed (so the player drops them from the queue), or that it's
available again (so a queue waiting to resume tries again).

## Nodes: one browser for every source

Sources return generic **nodes**, so the app renders every catalogue with the
same components:

```json
{ "id": "local:album/3", "kind": "album", "title": "Dummy", "subtitle": "Portishead",
  "art": "/api/v1/library/albums/3/art?size=small", "duration_ms": 2940000,
  "playable": true, "children": true }
```

`kind` is `folder`, `artist`, `album`, `track`, `playlist`, `station` or
`input`. `children` means it can be browsed (its `id` is the next `node`),
and `playable` that its `id` can be queued. Pages are `offset` + `limit` like every
list in the API. A custom panel per source is a last resort.

## Built in, or a plugin

| | Built-in | Plugin |
|---|---|---|
| Written in | Rust, a crate in `core/sources/` | Rust today with `ap-plugin-sdk` (any language can speak the protocol) |
| Runs | Inside `audiopid` | Its own process, supervised by `audiopid` |
| Talks through | The `Source` trait | The Source Plugin Protocol: JSON lines over a Unix socket |
| Used for | The library (`local`) | Spotify, AirPlay, Bluetooth, SoundCloud, Bandcamp, and new sources |

Inside `audiopid`, a plugin *is* a `Source` (`ExternalSource`), so the player
can't tell them apart. Unofficial integrations (undocumented APIs, scraping)
are always plugins. See [Plugins](../plugins/README.md).

## What the core provides

The core provides these services so sources stay small: settings and
secrets storage, the generated settings card, the stream proxy, process
supervision, PipeWire routing (the audio switch), cover art serving, and
mount and network availability events. Planned:
sign-in flows (OAuth), an HTTP client with rate limiting, scrobbling, and a
conformance suite every source must pass.
