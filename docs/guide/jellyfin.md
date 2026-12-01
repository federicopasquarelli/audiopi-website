# Jellyfin

Play the music of your Jellyfin server: artists, albums, playlists and
favourites, streamed from the server as they are. The music stays on the
server. AudioPi's own library stays as it is, and one queue can mix both.
Jellyfin shows what AudioPi plays and counts the plays.

Jellyfin itself runs on another computer on your network (a NAS, a PC):
it's too big for a Pi Zero 2 W, and AudioPi doesn't run it.

## Install

Open **Plugins** and install Jellyfin. It needs no system packages.

## Signing in

On Jellyfin's page under Plugins, fill in:

- **Server address**: the address you open Jellyfin at, with its port, for
  example `http://192.168.1.20:8096`. Covers load from it too, so it has to
  work from your phone as well (`localhost` won't do).
- **Username** and **Password** of a Jellyfin user that can see your music
  libraries. The password is kept on the device only, like every plugin's
  secrets.

The card then says who's signed in, or what's wrong: the server can't be
reached, or Jellyfin turned down the username or password. AudioPi shows
up in Jellyfin's dashboard under Devices, named after the device.

## Browsing

Open **Library → Sources → Jellyfin**:

- Artists (album artists), each with their albums, newest first.
- Albums, and Recently added (the newest 100).
- Playlists, in their own order.
- Favourite tracks, playable as a whole.

Play, Shuffle, Play next, Add to queue and Add to playlist work as for the
library. Playing an artist, a playlist or the favourites queues up to 500
tracks.

## Search

The Search page includes Jellyfin, in its Artists, Albums and Tracks
sections.

## What plays

Each track plays as the file it is on the server: FLAC stays FLAC, nothing
is transcoded. AudioPi streams it over your network and seeks at once. A FLAC
track takes about 1 Mbit/s, which Wi-Fi on any Pi handles.

While one of its tracks plays, Jellyfin's dashboard shows AudioPi playing
it, and the play counts in its history and "last played".

## Not yet

Casting from Jellyfin's apps (AudioPi in their "play on" menu), more than
one server, and genres. It hasn't been tried on a Pi yet.
