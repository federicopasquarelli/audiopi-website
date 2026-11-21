# Playlists

Playlists hold items from any source, so a library track can sit next to a
SoundCloud one. They're kept in the library database on the device.

## Making one

- **Add to playlist** in any play menu (albums, folders, artists, tracks,
  other playlists) adds to an existing playlist or a new one.
- **Save as playlist** on the Queue page saves every item, in play order.
- The API takes `POST /api/v1/playlists` with a name and items.

## The playlist page

**Library → Playlists** lists them A–Z. On a playlist's page you can drag
items to reorder them, remove items, rename or delete the playlist, and
Play, Shuffle, Play next or Add to queue it like an album.

## What an item remembers

Each item is kept with what its source said about it when it was added
(title, artist, album, length, cover), so it still shows when its source is
gone (a plugin uninstalled, a drive unplugged).

Library tracks are linked to the library and show their current tags. When
a scan deletes a library track, its item stays, marked missing, and is left
out when the playlist plays.

A playlist plays as one URI, `local:playlist/<id>`, which the device expands
into its items. Names are 1–200 characters; a playlist holds at most 10,000
items.

## Not yet

Smart playlists (most played, recently added…), M3U/XSPF import and export,
and relinking a missing track when its file comes back somewhere else.
