# Your library

AudioPi indexes the music in its library folders into a SQLite database
on the device (`/data/db/library.db`) and browses that, not the disk.

## Choosing the folders

**Settings → Library → Music library** has a folder picker that browses the
device itself: `/data/music` (internal storage), USB drives under `/media`,
and so on. Changing the folders starts a scan by itself. Removing one asks
first: its tracks leave the library with their play history, and playlists
show them as missing. The files on disk aren't touched.

The setting is `library.roots` (absolute paths, none inside another, at most
32).

## Scanning

Scans are incremental: a file whose size and modification time haven't
changed isn't read again, so rescanning an unchanged library takes seconds.
Folders are walked and tags read on every core, with limits chosen from the
board's cores and RAM. The scanner reads only tags, never the audio.

A folder that isn't there (an unplugged drive), or a folder under `/media`
with no drive mounted in it, is reported as offline, and its tracks stay in
the library, with their play counts and playlist entries. So do the tracks
of a folder that can't be read (a failing drive). Tracks under a folder
removed from the
settings are deleted. While a scan runs, its progress shows on the Music
library card.

Start a scan from the card, or with `POST /api/v1/library/scan`
(`{"full": true}` re-reads every file).

## Browsing

| Section | What's there |
|---|---|
| Albums | A cover grid, sorted by artist, title, year, recently added or recently played (albums never played come after), ascending or descending, loading as you scroll |
| Artists | Album artists, A–Z, recently added (by their newest album) or recently played (artists never played come after), ascending or descending. An artist's page shows their albums, then every album in full. With the [TheAudioDB plugin](./artists.md), each artist's picture and biography |
| Folders | The folders as they are on disk, in natural order (`CD2` before `CD10`), with breadcrumbs |
| Genres | Genre → its albums |
| Playlists | Your [playlists](./playlists.md) |
| Sources | Every source's own catalogue, through the generic browser |

Names sort by their letters without accents or case: `Øjne` sorts with O,
`Édith` with E.

### How albums are grouped

- Tagged album + album artist → one album per pair.
- An album without album artist → grouped by title within its folder, so a
  compilation stays one album, "Various artists".
- No album tag → the folder is the album.
- `CD1` / `Disc 2` subfolders belong to the album in their parent folder.

Album ids stay the same across rescans while the album exists.

## Recently played and history

A track counts as played when it starts. The Library page shows recently
played tracks; **Show all** opens the full history. Plays older than
`library.history_days` (default 90; `0` keeps them forever) are dropped. The
setting is on the Library card.

## Cover art

AudioPi looks for a `cover`, `folder`, `front` or `album` image (jpg, png,
webp) in the album's folder, then any image there, then the picture embedded
in the first track. It makes square JPEG thumbnails, 300 and 800 px, cached
in `/data/cache/art/`. The images in your music folders are never
modified.

**Settings → Library → Refresh covers** empties the thumbnail cache, for when
you've replaced covers; they're made again in the background.

## Formats

FLAC, MP3, AAC/M4A/ALAC, Ogg Vorbis, Opus, WAV and AIFF play as they are.
APE, WavPack, Musepack and HE-AAC files are listed too, and play once ffmpeg
is installed on the Pi (`sudo apt install ffmpeg`); without it they're
skipped as not supported.
