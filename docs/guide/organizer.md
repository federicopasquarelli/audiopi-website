# Library organizer

This plugin puts your music in order. Each track goes into folders named by
its tags, following a pattern, together with the album's pictures and the
other files next to it. Tracks it can't name go to an **Unsorted** folder,
under the path they had before. Moved tracks keep their plays, their place
in playlists and in the queue.

Only what isn't in its place moves. The first run on a messy library moves
almost everything; after that, a run moves only the music you added or
whose tags you changed.

## Setting it up

Open **Plugins** and install Library organizer. On its card, choose:

| Setting | What it is |
|---|---|
| Folders to organize | Library folders, or folders inside them. Your whole music folder organizes it in place; a folder new music lands in (downloads, a network share) files only what arrives there |
| Output folder | Where the new folders go: one of the folders to organize, or a library folder that holds them (a downloads folder inside your music) or is outside them. Never a folder inside one you organize |
| Folder pattern | How folders and files are named (below) |
| Unsorted folder | The folder, inside the output folder, for tracks the pattern can't name. **Unsorted** unless you change it |

Then open it from the menu (**Library organizer**) and press
**Organize now**, or press it on the card.

A run starts by scanning the library, so music copied in since the last
scan is organized too, and scans it again when it's done.

## The pattern

The default is:

```
%albumartist%/[%year% - ]%album%/[%disc%-][%track% ]%title%
```

`/` separates folders; the last part names the file, which keeps its
extension. So a track of Pink Floyd's *Animals* becomes
`Pink Floyd/1977 - Animals/01 Pigs on the Wing.flac`.

| Tag | Is |
|---|---|
| `%albumartist%` | The album artist, or the track's artist when there's none |
| `%artist%` | The track's artist |
| `%album%`, `%title%`, `%genre%` | As tagged |
| `%year%` | The year |
| `%disc%` | The disc number, left out when the album has one disc |
| `%track%` | The track number, two digits (`07`) |

What's inside `[ ]` is left out when one of its tags is empty: an album
without a year becomes `Animals`, not ` - Animals`. A track missing any
other tag of the pattern goes to Unsorted.

Names are made to work on every drive, FAT USB sticks too: `/ \ : * ? " < > |`
become `_`, and a name never starts with a dot (it would be hidden).

## What happens to your files

- **Letter case:** "ABBA" and "Abba" go into one folder. An existing folder
  keeps its spelling; otherwise the spelling most of the tracks have wins.
- **Pictures and other files:** `cover.jpg`, `folder.jpg`, other images,
  `.cue`, `.log`, `.nfo` and folders without music such as `Scans/` move
  with the album. They're moved as they are, never re-encoded. When a folder
  mixes several albums, each album gets its own copy of the pictures.
- **Lyrics:** a `.lrc` file named like its track is renamed with it.
- **CD1, CD2:** discs in their own folders end up in one album folder; two
  covers with the same name become `cover.jpg` and `cover (2).jpg`.
- **Nothing is overwritten.** If two tracks would get the same name, or a
  file is already there, the track goes to Unsorted instead.
- **Old folders** are removed once empty. A folder with something left in
  it (a file nobody claimed, music the library couldn't read) stays and is
  listed in the report. A folder with music in it is never removed.
- Files lying directly in the folders you organize (not in a subfolder) are
  left where they are: they belong to no album.

## The report

When a run ends, a [notification](./notifications.md) says how many tracks
moved, and the page shows the report: counts, then every file moved, the
tracks in Unsorted and why (a missing tag, or another file in its place),
the moves that failed, and the folders removed or kept. **Download the
report** saves it as a text file. The last ten reports are kept.

Fix a track's tags with the [tag editor](./tags.md) and run it again: the
track leaves Unsorted for its place.

::: tip
On a USB drive, moving a file is almost instant. When the output folder is
on another drive than the music, every file is copied, checked and only
then removed from where it was, which takes as long as copying the music.
:::
