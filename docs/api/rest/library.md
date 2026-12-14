# Library

The index of the music under `library.roots`. Scan progress and changes are
pushed on the `library` topic. The library is also the `local` source: every
track, album, artist, genre and folder has a `uri` the queue takes:

| URI | |
|---|---|
| `local:track/12` | A track |
| `local:album/3` | An album, by disc and track number |
| `local:artist/<name>` | All of an album artist's albums, oldest first |
| `local:genre/<name>` | A genre's albums, by album artist |
| `local:folder/<path>` | A folder and everything below it (path without the leading `/`) |

## Scanning

- `GET /library` → `ScanStatus`: `state` (`idle` / `scanning`), `progress`
  (`phase`: `walking` / `reading` / `saving`, file counts), `last` (counts of
  the last scan: `added`, `updated`, `removed`, `unreadable`,
  `offline_roots`), `error`, `stats` (`tracks`, `albums`, `artists`,
  `duration_ms`).
- `POST /library/scan` queues a scan and answers `202` with the status. Body
  optional: `{"full": true}` re-reads every file. Requests made during a scan
  merge into one follow-up. WebSocket: `library.scan`.

A root that doesn't exist (an unplugged disk) is reported in
`offline_roots`, and its tracks are kept.

## Browsing

| Call | Returns |
|---|---|
| `GET /library/albums?sort=&order=&artist=&genre=&offset=&limit=` | `Page<AlbumSummary>`. `sort`: `artist` (default: album artist, year, title), `title`, `year` (newest first), `added`, `played` (only albums with a played track). `order`: `asc` or `desc`, default the sort's own (names A–Z, the others newest first). `include_unplayed=true` (with `played`): the albums never played too, after the played ones |
| `GET /library/albums/{id}` | `AlbumDetail`: the summary plus `dir`, `formats` and `tracks` in play order |
| `GET /library/artists?sort=&order=&offset=&limit=` | `Page<ArtistSummary>`: album artists with counts, one album's cover (`art`) and the artist's own picture (`image`: an http(s) URL on another host that a plugin set, `null` for none; show it in place of `art`). `sort`: `name` (default, A–Z), `added` (recently added first, by the artist's newest album), `played` (recently played first; only artists with a played track). `order`: `asc` or `desc`, default the sort's own. `include_unplayed=true` (with `played`): the artists never played too, after the played ones |
| `GET /library/genres` | `GenreSummary[]` A–Z with album counts |
| `GET /library/folders?path=` | `FolderListing`: without `path`, the roots; else subfolders (natural order, recursive counts), tracks, `parent` and `ancestors` for breadcrumbs |
| `GET /library/history` | `Page<PlayedTrack>`: played tracks, latest first, with `played_ms` and `play_count` |

Names sort by their letters without accents or case. Album ids stay the same
across rescans while the album exists.

## Artist pictures

`PUT /library/artists/image` with `{"name", "url"}` sets an artist's
picture: `name` is an album artist of the library (matched ignoring case),
`url` an `http://` or `https://` URL (at most 2048 characters, no spaces),
or `null` to clear it. `400` for any other `url`, `404` if no album has that
album artist. It returns `ArtistImage` (`{name, image}`, the name as on the
albums) and publishes the same as `library.artist`. The picture is kept by
name, so it's there again if the artist's albums leave the library and come
back. WebSocket: `library.set_artist_image`. The
[TheAudioDB plugin](../../guide/artists.md) sets them.

## Search

`GET /library/search/artists|albums|tracks?q=&offset=&limit=`. Every word of
`q` must match a word or its start (`bea` finds *The Beatles*), ignoring case
and accents; best match first. Without `q`, `400`; a `q` with no words finds
nothing.

## Covers

`GET /library/albums/{id}/art?size=small|large|original`: `small` is a
300 px JPEG, `large` (default) 800 px, `original` the image as stored.
Responses carry an `ETag` (`If-None-Match` → `304`) and
`Cache-Control: private, no-cache`, since an album id can later belong to
another album. `404` when there's no cover.

`POST /library/art/refresh` empties the thumbnail cache (`ArtRefresh`:
`removed`, `albums` being remade). The cache generation is part of every
ETag, so browsers fetch the new thumbnails. WebSocket: `library.refresh_art`.

## Tags

- `GET /library/albums/{id}/tags`, `GET /library/tracks/{id}/tags` →
  `TrackTags` read from the files (nothing filled in: an untagged title is
  `null`; `has_cover`: the tag holds a picture). `422 unreadable` if a file can't be read.
- `POST /library/tags` with `{"tracks": [ids…], "changes": {…}}` (1–1000
  tracks, the same changes to each). In `changes`, a field left out stays,
  `null` or `""` removes it, a value replaces it. Text is trimmed, one line,
  at most 1024 characters; `year`, `track_no`, `disc_no` are 1–9999.

```json
{ "tracks": [41, 42, 43], "changes": { "album": "Dummy (Remastered)", "year": 1994, "genre": null } }
```

The result (`TagEditResult`) has `tracks` as the index has them now, and
`failed` (`{id, code, message}`; `read_only`, `unreadable`, `failed`) for
files that couldn't be written. Changing an album's title or album artist
gives its tracks a new album id. WebSocket: `library.edit_tags`.
- `POST /library/tags/batch` with `{"edits": [{"track": id, "changes": {…}}, …]}`
  (1–1000 edits, each track once): each track its own changes, e.g. a
  MusicBrainz release's titles and numbers. Every file is written once and
  the index updated once for all of them, so an album regroups once. The
  same `TagEditResult`, its `tracks` in the edits' order. An edit's
  `"cover": {"source": "<id>", "key": "<key>"}` (an image that source
  serves at `/sources/{source}/art/{key}`, JPEG or PNG) replaces the file's
  embedded front cover. WebSocket: `library.edit_tags_batch`.

## Moving files

- `GET /library/tracks?dir=&offset=&limit=` → `Page<TrackFile>`: the tracks
  under a folder (inside a library folder), by path, with their tags as the
  index has them and nothing filled in. For tools that file music by tags.
- `POST /library/move` with `{"moves": [{"from", "to", "copy"?}…], "stop_at"?: [folders]}`
  (1–500 files, in that order). Paths are absolute, inside a library
  folder; nothing is ever overwritten. `copy: true` leaves `from` in place.

```json
{ "moves": [{ "from": "/data/music/dl/01.flac", "to": "/data/music/Low/2001 - Things We Lost/01 Monkey.flac" }], "stop_at": ["/data/music"] }
```

A moved track keeps its id: its plays, playlists and queue entries follow
it. Folders a move leaves empty are removed, up to a library folder or one
in `stop_at`. The result (`MoveResult`) has `moved`, `failed` (`{from, to,
code, message}`; `exists`, `not_found`, `outside_library`, `invalid`,
`read_only`, `io`) and `removed_dirs`. It waits for a running scan.
WebSocket: `library.move`.

## Endpoints

<ApiSpec :tags="['library']" />
