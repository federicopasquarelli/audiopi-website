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
| ▶ on a track in a list | Replaced with the whole list (*Play from here*) | Yes, from that track |

Folders play recursively: subfolders in natural order, each by disc and
track number, then file name. An artist plays all their albums, oldest first,
and a genre plays its albums by album artist. After a Play replaces your
queue, a toast offers **Undo** to bring the previous queue back.

## The queue page

The page lists what's up next in the real play order (with shuffle on, the
shuffled order). Use an item's ▶ to play it, drag to reorder, or remove items.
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

## When a receiver plays

When Spotify Connect, AirPlay or Bluetooth starts playing, it takes the
output: your queue pauses and is kept, Now playing shows the receiver's
track, and the controls go to it (as far as it supports them). Playing
anything from AudioPi takes the output back. The volume is shared, so the
level stays the same at the switch. See
[Concepts → Hand-over](../concepts/arbitration.md).

## Playing on your phone

In the phone app, the speaker button next to the volume opens **Play on**.
Pick **This phone** to play the queue on the phone instead of the device's
speakers; pick the device to bring it back. The music goes on where it was
both ways, and only one of them plays at a time.

- It's the same queue: every other app and browser shows *Playing on* and
  the phone's name, and their controls still work.
- Pause, seek and volume on the phone act at once. The phone's volume
  buttons are the phone's own volume meanwhile.
- It keeps playing with the screen locked, and through short gaps in the
  connection. If the phone is closed, or out of reach for more than 30
  seconds, the queue waits on the device, paused where it was, so nothing
  starts playing at home by itself.
- Tracks from your library and from SoundCloud, Bandcamp, YouTube,
  Jellyfin and radio play on the phone. The phone always fetches them from
  the device, also over [AudioPi Anywhere](./web-app.md). A track whose
  format the phone can't play (WMA, APE, DSD, ALAC on some phones) is
  skipped, with a notification.
- Spotify, AirPlay and Bluetooth play on the device's speakers, as always.
  When one of them starts, the phone stops.
- If the phone can't reach the AudioPi, or the connection drops, a
  message says so, and another when it's connected again.
- Crossfade, volume levelling and the equalizer don't apply on the phone.

::: warning
Built, but not yet tried on a phone.
:::

## Not yet

"Stop after current" in the app (it's in the API), album shuffle and
keyboard shortcuts.
