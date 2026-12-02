# Editing tags

AudioPi has its own tag editor, built on lofty.

## From the album page

The tag editor opens as a panel on the right of the screen (swipe it right,
or tap outside it, to close it).

- **Edit tags** in the album's ⋯ menu edits the album, album artist, genre
  and year of all its tracks, plus every track's own fields. Where tracks differ, the
  field shows "Multiple values" and changes only if you type in it.
- **Edit tags** in a track's ⋯ menu edits every field of that track.

The fields are title, artist, album, album artist, genre, year, track and
disc, the same ones the library indexes.

## From MusicBrainz

With the **MusicBrainz** plugin installed (Plugins), the album's tag editor
has a **MusicBrainz** button at its bottom: handy for downloads whose tags
are a mess. It shows the MusicBrainz check in the same panel, made wider;
the arrow at its top goes back to the tags.

1. Search for the album's release by name and artist (filled in from the
   album), or paste a musicbrainz.org release link. The results show each
   release's date, country, format and track count; the count is marked
   when it's the album's.
2. **Use** the right one. Each track's changes are listed (old → new),
   matched by title, file name, track and disc number and length. Untick a
   field (genre starts unticked) or a track to leave it as it is. The
   release's tracks missing from the album, and the album's tracks matching
   none, are listed too.
3. **Write** the changes, and confirm. Nothing is written before.

It writes title, artist, album, album artist, year, track, disc and genre,
and the release's front cover from the [Cover Art Archive](https://coverartarchive.org),
shown before you write. The cover goes into the tracks that have none;
tick **Replace covers the files already have** to put it in every track.
It's embedded in the files: an image file in the album's folder (such as
`cover.jpg`) is never changed, and still comes first as the album's cover
in AudioPi.

::: tip What leaves the device
The album's name and artist are sent to [MusicBrainz](https://musicbrainz.org)
by the device (not by your browser), at most one request a second; the
cover is downloaded by the device too. The
plugin's **Contact** setting (an email or a web page) is sent with them so
MusicBrainz can reach you; left empty, AudioPi's project page is.
:::

## How files are written

In FLAC and MP3 files the tags sit in a header before the music, with some
spare room after them. When the new tags fit in that room, only the header
is rewritten, a few KB per file, so saving an album takes a moment even on a
slow USB drive. AudioPi then reads the file back, and puts the old header
back if the file came out damaged.

When the new tags don't fit (a cover added, or a file with no spare room),
the file is written once into a hidden copy next to it, which then replaces
it. AudioPi leaves spare room in the new file, so the next edits fit. Other
formats (Ogg, Opus, MP4, WAV, AIFF…) are always saved through a copy, so a
failure there leaves the original as it was.

Don't unplug the drive or cut the power while tags are being written.

- The file's main tag is written (ID3v2 for MP3/WAV/AIFF, Vorbis comments for
  FLAC/Ogg/Opus, MP4 atoms, APE). Its other tags and the
  fields AudioPi doesn't know about stay as they were, and so does the
  embedded cover: only the MusicBrainz plugin (above) adds one.
- Only the edited files are re-indexed (no rescan), and the app updates at
  once. Changing an album's title or album artist regroups its tracks under
  a new album; the album page follows them.
- A file that can't be written (on a read-only share) is reported as such;
  the others are still saved.

::: tip
The first save of an album whose files have no spare room goes through
copies, which takes a while on a slow SD card or USB drive. Later edits fit
and are quick.
:::

## Not yet

Undo, in-place saves for Ogg, Opus, MP4, WAV and AIFF, editing covers in the editor itself, patterns
(rename files from tags, fill tags from paths), setting a cover from a
file of your own, and editing outside the album page.
