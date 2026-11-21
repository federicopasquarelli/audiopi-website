# Lyrics

See the lyrics of what's playing, following the song when they're timed. They
work for any source: your library, Spotify, AirPlay, Bluetooth, SoundCloud or
Bandcamp, as long as it reports the track's title and artist.

## Setting it up

Open **Plugins** and install Lyrics (LRCLIB). It needs no account and no
system packages. Lyrics show only while this plugin is installed and turned
on; without it no lyrics show, not even your own `.lrc` files.

## Your own lyrics files

Put an `.lrc` file next to a track in your library, with the same name:
`Song.flac` and `Song.lrc`. It's used before LRCLIB. A file you add or
correct counts from the next time the track plays, with no rescan.

A file without times shows as text to scroll.

## Lyrics from the internet

::: tip What leaves the device
These lyrics come from [LRCLIB](https://lrclib.net), a free online lyrics
database. The title, artist, album and length of each track you play are sent to
lrclib.net by the device (not by your browser), unless the track has its own
`.lrc` file. Uninstall the plugin to stop this.
:::

## Where they show

- In Now playing, the lyrics take the cover's place, and the cover moves next
  to the title. The line playing stays in the middle, and tapping a line jumps
  to it. Scroll by hand to read ahead; the lyrics catch up a few seconds later.
  The microphone button goes back to the cover, and your browser remembers the
  choice.
- On Home, the player shows the line playing and the next one, to the right
  of the controls on a large screen.

Both are in a card coloured after the track's cover.

Tracks with no lyrics, and instrumentals, look as they do without the plugin.
Lyrics without times show in Now playing only, as text to scroll.

## Good to know

Everything below is about LRCLIB:

- Each track is looked up once. The answer is kept on the device, so its lyrics
  also work offline later. A track with no lyrics is tried again after a week,
  since the database grows.
- A track needs an artist to be looked up: a title alone could find someone
  else's song.
- If LRCLIB can't be reached, the lookup is tried again every minute while the
  track plays.
- The timing comes from whoever added the lyrics to LRCLIB, for a release of
  about the same length, so it can be slightly off.
