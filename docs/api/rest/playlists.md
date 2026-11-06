# Playlists

User playlists, kept in the library database. A playlist is an ordered list
of item URIs of **any source**, each kept with what its source said about it
when added (title, artist, album, length, cover), so it still shows when its
source is gone. Library tracks are linked by id and show their current tags;
when a scan deletes one, it stays, marked `missing`.

A playlist plays as one URI, `local:playlist/<id>` (its `uri`), through the
queue commands: it expands into its items in order, leaving out `missing`
ones (so `start` in `queue.replace` counts only the others). It's also a node
of the `local` source (`local:playlists` lists them), and can itself be added
to another playlist.

Every change publishes `library.playlist` (`PlaylistChanged`: the `id`, and
the `playlist` as it is now, `null` once deleted).

## Reading

| Call | Returns |
|---|---|
| `GET /playlists?offset=&limit=` | `Page<PlaylistSummary>`, A–Z: `id`, `uri`, `name`, `item_count`, `duration_ms`, `art`, `created_ms`, `updated_ms` |
| `GET /playlists/{id}` | One `PlaylistSummary` |
| `GET /playlists/{id}/items?offset=&limit=` | `Page<PlaylistItem>` in order: entry `id`, `uri`, `title`, `artist`, `album`, `album_id`, `track_no`, `year`, `duration_ms`, `art`, `format`, `missing` |

## Changing

| Call | Body | WebSocket |
|---|---|---|
| `POST /playlists` | `{"name", "items": [uri…]}` (`items` optional) → `201` | `playlists.create` |
| `PATCH /playlists/{id}` | `{"name"}` | `playlists.rename` |
| `DELETE /playlists/{id}` | – (answers with the playlist as it was) | `playlists.delete` |
| `POST /playlists/{id}/add` | `{"items": [uri…], "position": 0}` (`position` optional: the end) | `playlists.add` |
| `POST /playlists/{id}/remove` | `{"ids": [entry id…]}` (ids not in it are ignored) | `playlists.remove` |
| `POST /playlists/{id}/move` | `{"from", "to"}`: positions, `to` counted after taking the item out | `playlists.move` |

Each answers with the `PlaylistSummary`; over the WebSocket the playlist's
`id` goes in `params`. Names are 1–200 characters on one line; a playlist
holds at most 10,000 items (`422 invalid_params`). An unknown playlist or a
`move` past its end is `404`; an empty `items` in `add` is `400`.

## Endpoints

<ApiOperations tag="playlists" />
