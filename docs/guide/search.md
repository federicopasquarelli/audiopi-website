# Search

The **Search** page searches the library and every ready source that can
search (SoundCloud, Bandcamp and Radio, for example), and shows the results in
sections: **Artists**, **Albums**, **Tracks**, **Playlists** and **Stations**.
Each section lists the library's results first, then each source's. A small
icon beside every result shows where it comes from (the library's icon, or
the plugin's), and hovering it shows the source's name.

The tabs pick one section. **All** shows the first few results of each
source in every section, with **Show all** to open that section's tab; a tab
lists everything, loading more as you scroll. Playlists and Stations appear
only when a source that's on searches for them. Tapping a track plays the
section's tracks from it, whatever their sources.

The **Sources** menu beside the search box turns each source, and the
library, on or off. The choice is kept in this browser.

## The library

The library is searched for artists, albums and tracks. Every word you type must match a word,
or the start of one: `bea` finds *The Beatles*. Case and accents are
ignored. Results come best match first; a match in a title counts most, then
the artist. Untagged tracks are found by their file name.

It's an FTS5 full-text index inside the library database, kept up to date as
scans and tag edits change tracks.

## Sources

A source with the `search` capability gets the same query once for each
kind its manifest lists in `search_kinds`, and answers with the same items
its catalogue browses, only of that kind:

| Source | Sections |
|---|---|
| SoundCloud | Artists, Albums, Playlists, Tracks. Pasting a `https://soundcloud.com/…` link finds what it points to, in its section |
| Bandcamp | Artists (artists and labels), Albums, Tracks; up to 50 of each. Pasting a link to an album, track or artist page finds what it points to |
| Jellyfin | Artists, Albums, Tracks |
| Radio | Stations. Pasting a stream link finds it |

A source without `search_kinds` is searched as a whole: its results (tracks,
and folders to open) are listed under its name at the end of All.
