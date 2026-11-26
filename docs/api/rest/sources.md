# Sources

Every music input is a source: `local` (the library) and every installed
plugin (`soundcloud`, `bandcamp`, `spotify`, `airplay`, `bluetooth`). The list is also
pushed on the `sources` topic. See [Concepts → Sources](../../concepts/sources.md).

| Status | `code` | When |
|---|---|---|
| 404 | `not_found` | Unknown source or node |
| 502 | `source_failed` | The source failed to answer |
| 503 | `source_unavailable` | The source can't serve requests now (offline, signed out) |

## The list

`GET /sources` → `SourceInfo[]`: each source's manifest (`id`, `name`,
`kind`: `catalogue` / `receiver` / `live`, `capabilities`, `auth`: `none` /
`api_key`) and `status`: `{"state": "ready"}`, or `disabled`, `starting`,
`needs_auth`, `unavailable` (with a `reason`), `error` (with a `message`).

## Browsing

`GET /sources/{id}/browse?node=&offset=&limit=` → `NodePage`: a page of a
node's children (`limit` 1–500, default 50), with the node's `title`, whether
it plays as a whole (`playable`), and `total`. Without `node`, the source's
root.

```json
{
  "title": "Albums", "playable": false, "total": 412, "offset": 0,
  "items": [
    { "id": "local:album/3", "kind": "album", "title": "Dummy", "subtitle": "Portishead",
      "art": "/api/v1/library/albums/3/art?size=small", "duration_ms": 2940000,
      "playable": true, "children": true }
  ]
}
```

A source that pages with cursors and can't count gives a lower bound as
`total`: one more than it has given so far while there are more, so a client
asks for the next page until `total` stops growing.

| Source | Its tree |
|---|---|
| `local` | Root: `local:albums`, `local:artists`, `local:genres`, `local:folders` (and `local:playlists`); then albums, artists, genres and folders; an album's tracks; a folder's subfolders then tracks |
| `soundcloud` | Root: `soundcloud:charts` and the home page's groups (`soundcloud:selections:<name>`). Tracks `soundcloud:tracks:<id>`, playlists and albums `soundcloud:playlists:<id>`, artists `soundcloud:users:<id>` (two folders, `…:albums` and `…:playlists`, then their tracks) |
| `bandcamp` | Root: `bandcamp:discover:top` and `bandcamp:discover:new`, `bandcamp:genres` (each `bandcamp:discover:top:<tag>`), and with the `username` setting `bandcamp:collection` and `bandcamp:wishlist`. Albums `bandcamp:album:<band id>:<album id>`, tracks `bandcamp:track:<band id>:<track id>`, artists and labels `bandcamp:artist:<band id>` (every release) |

## Search

`GET /sources/{id}/search?q=&kind=&offset=&limit=` → `NodePage`, for a source
whose `capabilities` include `search`. Nodes with children (an artist, "every
playlist matching…") are browsed with `/browse`. With `kind` (`artist`,
`album`, `track`, `playlist`, `station`…), only nodes of that kind, no
folders: what the Search page's sections list. A source answers it for the
kinds in its manifest's `search_kinds` (in `GET /sources`); for any other
kind the page is empty (`total` 0). `400` without `q`, `503` for
a source that can't search (or not now). Reads only, so REST only.

## Sign-in

`POST /sources/{id}/login` with `{"api_key": "…"}`, `POST /sources/{id}/logout`,
for a source whose `auth` is `api_key`. The key is saved in
`/data/config/secrets.toml` and never returned by any route or event.
`400` for a source that doesn't sign in with a key, `422 invalid_secret` for
an empty or multi-line key. WebSocket: `sources.login` / `sources.logout`
with `id` in `params`.

The Spotify plugin takes its key as a `secret` plugin setting instead (see
[Plugins](./plugins.md)).

## Source art

`GET /sources/{id}/art/{key}`: an image a source serves itself, named in an
item's `art` (for a plugin, a file in its data folder's `art/`, such as the
cover an AirPlay sender sent). The key names that one image, so it's cached
for good (`Cache-Control: immutable`).

## Endpoints

<ApiOperations tag="sources" />
