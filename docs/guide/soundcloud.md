# SoundCloud

Search SoundCloud and play its charts, artists and playlists. You need no
account and there's nothing to set up.

## Install

Open **Plugins** and install SoundCloud. It needs no system packages.

## Browsing

Open **Library → Sources → SoundCloud**:

- Charts and the groups of SoundCloud's home page, each a list of
  playlists.
- Artists: their albums and playlists, then their tracks.
- Playlists and albums, with all their tracks.

Play, Shuffle, Play next, Add to queue and Add to playlist work as for the
library, and SoundCloud tracks mix with your own in one queue.

## Search

The Search page includes SoundCloud: artists, playlists and albums folders,
then matching tracks. Paste a `https://soundcloud.com/…` link to open what
it points to.

## What plays

- Public tracks play in full.
- Previews (30-second Go+ tracks), tracks blocked in your country and
  DRM-only tracks are listed but can't be played.
- Streams are AAC, played through AudioPi's [stream proxy](../concepts/stream-proxy.md):
  they start in a second or two and seek at once.

::: warning Unofficial
SoundCloud's official API needs an Artist Pro account and a client secret
per app, which an open-source program can't keep. The plugin uses the web
API that soundcloud.com itself uses, the way your browser does. It may stop
working for a while when SoundCloud changes its site, which is why it's a
plugin and not part of the core.
:::

## Not yet

Your own account (likes, feed). It hasn't been run on a Pi yet.
