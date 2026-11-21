# The library index

`ap-library` indexes the library folders into SQLite (`/data/db/library.db`,
rusqlite, WAL mode, migrations by `PRAGMA user_version`). The web app and the
`local` source browse the index, not the disk.

## Schema

| Table | Content |
|---|---|
| `tracks` | One row per audio file: path, root, folder, size, mtime, format, duration, rate, bits, channels, bitrate, tags, and its album key |
| `albums` | Rebuilt from `tracks` after each scan with one `INSERT … SELECT … GROUP BY album_key`, upserted by key so ids stay stable |
| `track_plays` | Play history: one row per track (last start, play count). Drives recently played and the history |
| `playlists`, `playlist_items` | User playlists; items by position, each a URI of any source with what it showed, library tracks linked by `track_id` (`ON DELETE SET NULL` → missing) |
| `tracks_fts`, `albums_fts` | Contentless FTS5 indexes for search, kept in step by triggers |
| Folders | No table. Subfolders and recursive counts are computed on request from an indexed range query |

## Why scanning is fast

1. The directory walk and tag reads run in parallel (rayon), with worker
   count and batch size chosen from the board's cores and RAM.
2. Only metadata is read: lofty parses headers and tags, never audio.
3. Scans are incremental: a file with an unchanged `(size, mtime)` is
   skipped. Removed files are found in memory, so an unchanged rescan
   writes nothing.
4. Writes are batched in large transactions with prepared statements. The
   album table is rebuilt once at the end, and only if tracks changed.
5. Covers stay off the critical path: thumbnails are made on request, and
   the small ones in the background after a scan that changed something.

Tag edits update only the files touched, with no rescan. Planned: inotify on
local disks and periodic rescans on shares.

## Removed tracks

Tracks whose file is gone are deleted with their plays, except under an
offline root (an unplugged drive). Their ids go to the `local` source,
which announces them as removed, and the player drops them from the queue.

## Search

`tracks_fts` covers each track's title (the file name without extension when
untagged), artist, album and album artist; `albums_fts` the album's title and
album artist; artists are found through albums. The tokenizer is
`unicode61` with accents removed, plus prefix indexes, so every query word
must match a word or its start. Results are ranked by bm25, title first.

## Thumbnails and palettes

- Files under `/data/cache/art/v2/<album id / 1000>/`: JPEG 300 and 800 px,
  cropped square from the centre, never enlarged, keyed by album id and a
  fingerprint of the source image. Large JPEGs are decoded at 1/2–1/8 scale.
- A generation number is part of every ETag; "Refresh covers" empties the
  cache and bumps it.
- Source images are never modified.
- For Now playing, `audiopid` takes six colours from the playing cover
  (median cut) of any source and publishes them as `cover.palette`. Only the
  latest is kept, in memory.

## MPD's own database isn't used

MPD plays files by absolute path. Browsing and search use only AudioPi's
index.
