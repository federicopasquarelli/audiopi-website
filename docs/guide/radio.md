# Radio

Listen to internet radio stations from around the world, by country, genre
and language, with no account. The stations come from
[radio-browser.info](https://www.radio-browser.info), a free directory kept
by its community.

## Install

Open **Plugins** and install Radio. It needs no system packages.

## Browsing

Open **Library → Sources → Radio**:

- Popular: the stations with the most votes (up to 500).
- Trending: the stations whose listener numbers are rising.
- Lossless: a few stations that stream in FLAC, such as Radio Paradise's
  mixes.
- Countries, Genres and Languages, each with its stations, most listened
  first.

Stations whose stream didn't work at the directory's last check are left
out. Each station shows its country, codec and bitrate.

A station's ▶ plays it, and the stations listed after it follow in the
queue: **Next** moves to the next station, like a tuner. Play next, Add to
queue and Add to playlist work as for anything else, and stations mix with
your own music in one queue.

## Search

The Search page includes Radio: stations whose name matches, most listened
first. Paste a stream link (`http://…` or `https://…`) to play any
station that isn't in the directory; links to `.pls` and `.m3u` playlists
work too.

## Favourites

Add the stations you like to a playlist (**Add to playlist** in a station's
menu), for example one called *Radio*. Each station you play is also kept
on the device, so your playlists of stations still play when the directory
is unreachable.

## What plays

- AudioPi plays each stream as the station sends it: MP3, AAC, Ogg, Opus,
  FLAC or HLS. Stations in HE-AAC (AAC+) sound duller unless ffmpeg is
  installed on the Pi (`sudo apt install ffmpeg`).
- A station plays until you press Next or Stop. There's nothing to seek.
- Starting a station counts a listen in the directory, as its rules ask.
  The directory's *Popular* and *Trending* lists are built from those counts.

## Not yet

The song playing on the station (Now playing shows the station's name),
and station logos. It hasn't been run on a Pi yet.
