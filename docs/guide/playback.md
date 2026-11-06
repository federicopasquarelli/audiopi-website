# Playback and the queue

AudioPi keeps the queue itself; MPD is only the engine that plays the
current item and the next one (for gapless playback). That's what lets one
queue mix sources, stay cheap with thousands of items, show the real shuffle
order and survive restarts. More in [Concepts → The queue](../concepts/queue.md).

## Starting playback

| Action | The queue | Starts playing |
|---|---|---|
| **Play** | Cleared and replaced with the item's tracks | Yes, from the first |
| **Shuffle** | Replaced, with shuffle on | Yes, from a random track |
| **Play next** | Inserted right after the current item | Only if nothing was playing |
| **Add to queue** | Appended | Only if nothing was playing |
| **Tap a track in a list** | Replaced with the whole list (*Play from here*) | Yes, from that track |

- **Folders play recursively:** subfolders in natural order, each by disc and
  track number, then file name.
- **An artist** plays all their albums, oldest first; **a genre** its albums
  by album artist.
- **Undo:** after a Play replaces your queue, a toast offers **Undo** to bring
  the previous queue back.

## The queue page

- **Up next** in real play order (with shuffle on, the shuffled order).
- **Tap** an item to play it, **drag** to reorder, remove items.
- **Save as playlist** makes a playlist of every item, in play order.
- Items from different sources sit side by side, each with its source.

An item that can't play (a deleted file, a source that's offline) is marked
**unplayable** and skipped; you get one notice for a run of skipped items,
not one per track. When a source says an item no longer exists (a file a scan
found deleted), it leaves the queue.

## Transport

| Control | Behaviour |
|---|---|
| **Play / Pause** | Toggle |
| **Previous** | Restarts the track after 3 s, otherwise the previous item |
| **Next** | The next item in play order |
| **Seek** | Drag the progress bar |
| **Shuffle** | On / off. Turning it on doesn't reorder your queue: a separate play order is kept, and turning it off continues in the original order from the current item |
| **Repeat** | Off, all, one. With shuffle, repeat all reshuffles each pass |
| **Volume / mute** | 0–100; mute keeps the level |

## Playback settings

**Settings → Audio → Playback**:

| Setting | Default | |
|---|---|---|
| **Resume after a restart** (`playback.resume`) | Off | After a restart (of AudioPi, the device, or MPD), play again if it was playing, from where it was. Off: it comes back paused at the same position |
| **Fade** (`playback.fade_ms`) | 0 | 0–2000 ms. Pause, stop and skips fade out first; resume fades in |
| **Crossfade** (`playback.crossfade_ms`) | Off | 1–10 s. The end of each track blends into the start of the next. Off, tracks are gapless |
| **Volume levelling** (`playback.replay_gain`) | Off | ReplayGain from your files' tags: per track, per album, or automatic (per album in order, per track when shuffled). Files without the tags play as they are |

Crossfade and volume levelling apply to the queue (the library and
streaming services), not to Spotify, AirPlay or Bluetooth, and change the
signal, so playback isn't bit-perfect while they're on.

If the queue's next item isn't reachable yet at boot (its USB drive is still
being checked and mounted), the player waits for its source to say it's
available, for up to 2 minutes, instead of skipping it.

## When a receiver plays

When Spotify Connect, AirPlay or Bluetooth starts playing, it takes the
output: your queue pauses and is kept, Now playing shows the receiver's
track, and the controls go to it (as far as it supports them). Playing
anything from AudioPi takes the output back. There's one shared volume, so
nothing gets louder or quieter at the switch. See
[Concepts → Hand-over](../concepts/arbitration.md).

## Not yet

"Stop after current" in the app (it's in the API),
album shuffle, keyboard shortcuts.
