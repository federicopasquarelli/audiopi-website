# Editing tags

AudioPi has its own tag editor, built on lofty.

## From the album page

- **Edit tags** in the album's ⋯ menu edits the album, album artist, genre
  and year of all its tracks, plus every track's own fields. Where tracks differ, the
  field shows "Multiple values" and changes only if you type in it.
- **Edit tags** in a track's ⋯ menu edits every field of that track.

The fields are title, artist, album, album artist, genre, year, track and
disc, the same ones the library indexes.

## From MusicBrainz

With the **MusicBrainz** plugin installed (Plugins), the album's tag editor
has a **MusicBrainz** button: handy for downloads whose tags are a mess.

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

Each file is edited in place and synced to disk, with no copy made. When the
tags change size (most edits, and always when a cover is added), the file is
rewritten once, which takes longer for big files on a slow drive.
Don't unplug the drive or cut the power while tags are being written.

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
(rename files from tags, fill tags from paths), setting a cover from a
file of your own, and editing outside the album page.
