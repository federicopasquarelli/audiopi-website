# Playback and the queue

AudioPi keeps the queue itself. MPD only plays the current item and the
next one (for gapless playback), so one queue can mix sources, hold thousands
of items cheaply, show the real shuffle order and survive restarts. More in [Concepts → The queue](../concepts/queue.md).

## Starting playback

| Action | The queue | Starts playing |
|---|---|---|
| Play | Cleared and replaced with the item's tracks | Yes, from the first |
| Shuffle | Replaced, with shuffle on | Yes, from a random track |
| Play next | Inserted right after the current item | Only if nothing was playing |
| Add to queue | Appended | Only if nothing was playing |
| Tap a track in a list | Replaced with the whole list (*Play from here*) | Yes, from that track |

Folders play recursively: subfolders in natural order, each by disc and
track number, then file name. An artist plays all their albums, oldest first,
and a genre plays its albums by album artist. After a Play replaces your
queue, a toast offers **Undo** to bring the previous queue back.

## The queue page

The page lists what's up next in the real play order (with shuffle on, the
shuffled order). Tap an item to play it, drag to reorder, or remove items.
**Save as playlist** makes a playlist of every item, in play order. Items
from different sources sit side by side, each labelled with its source.

An item that can't play (a deleted file, a source that's offline) is marked
unplayable and skipped. A run of skipped items gives one notice, not one per
track. When a source says an item no longer exists (a file a scan
found deleted), it leaves the queue.

## Transport

| Control | Behaviour |
|---|---|
| Play / Pause | Toggle |
| Previous | Restarts the track after 3 s, otherwise the previous item |
| Next | The next item in play order |
| Seek | Drag the progress bar |
| Shuffle | On / off. Turning it on doesn't reorder your queue: a separate play order is kept, and turning it off continues in the original order from the current item |
| Repeat | Off, all, one. With shuffle, repeat all reshuffles each pass |
| Volume / mute | 0–100; mute keeps the level |

## Playback settings

**Settings → Audio → Playback**:

| Setting | Default | |
|---|---|---|
| Resume after a restart (`playback.resume`) | Off | After a restart (of AudioPi, the device, or MPD), play again if it was playing, from where it was. Off: it comes back paused at the same position |
| Fade (`playback.fade_ms`) | 0 | 0–2000 ms. Pause, stop and skips fade out first; resume fades in |
| Crossfade (`playback.crossfade_ms`) | Off | 1–10 s. The end of each track blends into the start of the next. Off, tracks are gapless |
| Volume levelling (`playback.replay_gain`) | Off | ReplayGain from your files' tags: per track, per album, or automatic (per album in order, per track when shuffled). Files without the tags play as they are |

Crossfade and volume levelling apply to the queue (the library and
streaming services) and not to Spotify, AirPlay or Bluetooth. They change
the signal, so playback isn't bit-perfect while they're on.

If the queue's next item isn't reachable yet at boot (its USB drive is still
being checked and mounted), the player waits for its source to say it's
available, for up to 2 minutes, instead of skipping it.

## Listening in a browser

The speaker button next to the volume (in the player bar on a computer, in
Now playing's bottom row on a phone) opens **Play on**: your AudioPi, or
**This browser**. Pick This browser and what AudioPi plays comes out of
your phone or computer instead of the device's speakers. The queue, the
controls and the volume stay the same; the volume now sets the browser's
level. Now playing shows *Playing in this browser* meanwhile.

- The sound is uncompressed (48 kHz/24-bit, about 2.3 Mbit/s), so it's
  meant for your home network.
- It lags the controls by a second or so (the browser's buffer).
- Only what AudioPi's player plays reaches the browser: the queue and
  casts. Spotify, AirPlay and Bluetooth stay on the speakers.
- Pick your AudioPi again, close the tab, or unplug your headphones, and
  the speakers come back after about 3 s.
- Several browsers can listen at once; the speakers stay silent until the
  last one stops.

## When a receiver plays

When Spotify Connect, AirPlay or Bluetooth starts playing, it takes the
output: your queue pauses and is kept, Now playing shows the receiver's
track, and the controls go to it (as far as it supports them). Playing
anything from AudioPi takes the output back. The volume is shared, so the
level stays the same at the switch. See
[Concepts → Hand-over](../concepts/arbitration.md).

## Not yet

"Stop after current" in the app (it's in the API), album shuffle and
keyboard shortcuts.
