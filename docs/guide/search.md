# Search

The **Search** page searches the library first, then every ready source that
can search (SoundCloud and Bandcamp, for example), showing each one's results under its
name.

## The library

- **Artists, albums and tracks**, a few of each. Tabs show one type in full
  (and hide the other sources).
- **Every word must match** a word, or the start of one: `bea` finds *The
  Beatles*. Case and accents are ignored.
- **Best match first.** A match in a title counts most, then the artist.
- Untagged tracks are found by their file name.

It's an FTS5 full-text index inside the library database, kept up to date as
scans and tag edits change tracks.

## Sources

A source with the `search` capability gets the same query and answers with
the same kind of items its catalogue browses: tracks to play, and folders to
open (an artist, "every playlist matching…").

SoundCloud's results start with three folders (artists, playlists and albums
matching), then the matching tracks. Pasting a `https://soundcloud.com/…`
link finds what it points to.

Bandcamp's start with two folders (artists and labels, albums matching),
then the matching tracks; Bandcamp gives up to 50 of each. Pasting a link to
an album, track or artist page finds what it points to.
