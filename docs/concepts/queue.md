# The queue

`ap-player` owns the queue. The audio engine (`ap-engine`) only gets a window
of the queue, the current item and the next one, which is all it needs for
gapless playback (files opened by absolute path).

| Why | |
|---|---|
| One queue for every source | Library files, SoundCloud, Bandcamp and future sources mix freely; the engine only knows files and URLs |
| Large queues stay cheap | Adding a 5,000-track folder is one database transaction, and the engine hears of two items at a time, so the Zero 2 W stays responsive |
| Shuffle order is AudioPi's | Up next shows the real play order |
| Persistence | Queue, position and modes survive restarts |
| Undo | A replaced queue can be restored |

That's the device's own player. Each phone that plays on itself gets a
player of its own on the device, with its own queue, and its phone is
its engine instead of the device's. Switching between the device and a phone copies
the queue across. See [Playing on your phone](../guide/playback.md#playing-on-your-phone)
and [Sending the queue](../api/rest/player.md#sending-the-queue).

## Items

The queue stores URIs and what to show for each (title, artist, album,
track number, duration, cover, format), as their source expanded them. Each
item also has its own `id`, so the same track can be queued twice.

Other sources' items keep what was saved with them, so a restored queue
shows them as they were even if their source is missing; those items are
skipped when they come up. Library tracks are the exception: the queue
keeps only their ids and shows their tags as they are now
([Persistence](#persistence)).

## Expand, then resolve

- Expand happens when items are added: the client sends the node
  (`local:album/3`), never thousands of URIs, and the source returns its
  items in play order.
- Resolve happens right before an item plays, every time: the source
  returns what the engine should open (a file path, a URL, or an HLS playlist for the
  stream proxy). Because this happens every time, URLs that expire are fine.

An item its source can't resolve is marked `unplayable` and skipped, with
one `player.skipped` event per run of skipped items. It's tried again when
its turn comes back.

## Play order and shuffle

Turning shuffle on doesn't reorder the stored queue. The player keeps a
separate **play order**: a random permutation of the remaining items, with
the current item first. `GET /queue/items` returns items in play order, so
the list shows what will actually play.

- Turning shuffle off goes back to the stored order, continuing from the
  current item.
- Items added while shuffle is on go to random positions in the remaining
  play order (*Play next* goes right after the current item).
- Repeat all with shuffle reshuffles at the end of each pass.

## Undo

`queue.replace` keeps the previous queue as a snapshot; `queue.undo`
restores it, once, until the next replace.

## Persistence

| File | What | Written |
|---|---|---|
| `/data/state/queue.json` | The items and their order: library tracks by their id alone, other sources' items with what their source said of them when queued | Only when the queue changes |
| `/data/state/playback.json` | Position, volume, modes, whether it was playing, the receiver that held the output | On other changes, and every 30 s while playing |

A library track in the queue always shows its tags as they are now: its
title, artist, album and cover are read from the library at start and again
after every change (a tag edit, a rescan), never kept from when it was
queued. A track deleted while AudioPi was off leaves the queue at start.

After a restart the player comes back paused at the saved position, or
playing with `playback.resume` on. Whether it should be playing is the
player's own state (start, pause, stop, the queue ending), never the engine's
reports: an engine may say it stopped as it goes away.

An item that can't play *yet* (its USB drive still being mounted at boot,
the network not up) isn't skipped: the player waits, for up to 2 minutes,
for its source to say it's available (`SourceEvent::Available`), unless a
command, a receiver or the engine going away ends the wait first. Nothing polls: the
local source says so when a library folder's drive is mounted, a plugin when
it becomes ready, and `audiopid` for every source when the device comes
online.

## Events

Every change publishes the `QueueView` as `queue.changed`: the queue's
version, size, current item and totals, never its items, which clients load
a page at a time from `GET /queue/items` (and again when the version
changes). The player state comes as `player.state`: one per change,
after it took place
(the player reads the engine's status first), and none while nothing changes.
There are no periodic events or position ticks: `position_ms` comes with
`position_ts`, and clients interpolate.
