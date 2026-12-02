# Bandcamp

Search Bandcamp and play what's selling and what's new, by genre, artist and
album, with no account. If you give your Bandcamp username, your collection
and wishlist show up too.

## Install

Open **Plugins** and install Bandcamp. It needs no system packages.

## Your collection (optional)

On Bandcamp's page under Plugins, set **Bandcamp username** to the
name in your profile's address (`bandcamp.com/name`; pasting the whole
address works too). Your collection and wishlist need to be public on your
Bandcamp profile. If there's no fan by that name, the card says so.

## Browsing

Open **Library → Sources → Bandcamp**:

- Best-selling and New arrivals, as on Bandcamp's discover page (up to 1000
  releases each).
- Genres, each with its best-selling releases.
- Collection and Wishlist, newest first, when a username is set.
- Artists and labels, with every release newest first. Playing one queues
  them all (up to 500 tracks).
- Albums, with all their tracks.

Play, Shuffle, Play next, Add to queue and Add to playlist work as for the
library, and Bandcamp tracks mix with your own in one queue.

## Search

The Search page includes Bandcamp: artists and labels and albums folders,
then matching tracks (Bandcamp gives up to 50 of each). Paste a link to an
album, track or artist page to open what it points to. Links on an artist's
own domain work too.

## What plays

- Every track an artist lets stream plays in full, as MP3 at 128 kbps. AudioPi
  plays it straight from Bandcamp and seeks at once.
- Some releases stream only a few tracks before you buy them. The others are
  listed on the album page but can't be played. Elsewhere (search, an
  artist's singles) such a track looks playable and is skipped when its turn
  comes.

::: warning Unofficial
Bandcamp has no public API for streaming, so the plugin uses the APIs
bandcamp.com and Bandcamp's app use, the way your browser does. It may stop
working for a while when Bandcamp changes them, which is why it's a plugin
and not part of the core.
:::

## Not yet

Purchases: signing in, downloading what you bought in FLAC into the
library, and playing purchased releases in full when their page doesn't
stream them. It hasn't been run on a Pi yet.
