# The stream proxy

Some services deliver audio AudioPi's engine can't play well by itself. `ap-stream` runs a
local **stream proxy**: the engine is given `http://127.0.0.1:<port>/stream/<n>.mp4` (or `/stream/<n>`),
and the proxy fetches, follows playlists and refreshes URLs. It never
transcodes, so the audio passes through untouched.

## HLS of fragmented MP4

A source resolves an item to `Playable::Hls` (an HLS playlist of fragmented
MP4, such as SoundCloud's AAC). The registry hands it to the proxy, and the
engine gets the proxy's URL.

### Why not play the playlist?

A playlist can't seek, and its signed URL expires. Measured with SoundCloud
on MPD 0.24, when MPD still played the queue:

- Seeking in a short track ended it (ffmpeg misread the fragment after
  the seek: 22 of 23 seeks), and seeking far into a long one downloaded every
  segment before the target while MPD didn't answer (43 MB for 10 minutes).
- The playlist's signed URL lasts about the track's length plus 2 minutes
  from when it's resolved, and the player resolves the next item while the
  current one plays: after a long track, it's dead.

### How it's served

As one MP4 file with byte ranges, laid out for ffmpeg, which decoded these
streams under MPD. AudioPi's engine now reads them with Symphonia (they're
AAC-LC; only HE-AAC goes to ffmpeg), and SoundCloud plays through it on the
Pi 5. Whether Symphonia needs the single `sidx` hasn't been checked.

1. The init section.
2. One `sidx` indexing the whole file, reaching its end (ffmpeg only trusts
   an index that does; with a `sidx` per segment it walks every fragment at
   open).
3. Each segment in a fixed-size slot, padded with a `free` box (its own
   `styp`/`sidx` dropped), so byte offsets map to segments from the playlist
   alone.
4. A small `free` box at the end.

Nothing is fetched until the engine opens the URL; then the init and first segment
together, the next segments two ahead, a few kept. A refused URL (401, 403,
404, 410) resolves the item again through the registry.

## Files fetched by byte ranges

Some servers send a whole file barely faster than it plays, but byte ranges
fast: YouTube's googlevideo gives ~29 KB/s without a range (a 149 kbps Opus
stream needs ~19 KB/s) and ~1.6 MB/s with one. A source resolves such an
item to `Playable::Ranged` (the file's URL). The proxy serves the engine the file
as it is, with its length and type, and fetches it from the origin in
pieces of 256 KB as the engine reads, two ahead, a few kept. Nothing is fetched
until the engine opens the URL; the first piece tells the file's length. A refused
URL resolves the item again, as for HLS.

### Result

Measured through `audiopid` on a PC, when MPD played the queue: a track starts in 1.2–2.4 s, seeks land
exactly and at once (45:00 into a 90-minute set: 0.4 s), tracks follow each
other gaplessly.

## Planned

`Playable::Proxy` (a source feeding bytes it assembles itself), MPEG-TS and
DASH, and checking the proxy's memory and CPU on a Zero 2 W.
