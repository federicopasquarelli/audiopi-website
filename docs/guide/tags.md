# Editing tags

AudioPi has its own tag editor, built on lofty.

## From the album page

- **Edit tags** in the album's ⋯ menu edits the album, album artist, genre
  and year of all its tracks, plus every track's own fields. Where tracks differ, the
  field shows "Multiple values" and changes only if you type in it.
- **Edit tags** in a track's ⋯ menu edits every field of that track.

The fields are title, artist, album, album artist, genre, year, track and
disc, the same ones the library indexes.

## Safe writes

Each file is written to a hidden copy in its own folder, synced to disk,
then renamed over the original. A failure or a power cut leaves the original
whole.

- The file's main tag is written (ID3v2 for MP3/WAV/AIFF, Vorbis comments for
  FLAC/Ogg/Opus, MP4 atoms, APE). Its other tags, the embedded cover and
  fields AudioPi doesn't know about stay as they were.
- Only the edited files are re-indexed (no rescan), and the app updates at
  once. Changing an album's title or album artist regroups its tracks under
  a new album; the album page follows them.
- A file that can't be written (on a read-only share) is reported as such;
  the others are still saved.

::: tip
Saving copies the file once, so saving a big album on an SD card or USB stick
takes a moment.
:::

## Not yet

Undo, in-place saves for FLAC and AIFF (no copy), cover art, patterns
(rename files from tags, fill tags from paths), MusicBrainz matching, and
editing outside the album page.
