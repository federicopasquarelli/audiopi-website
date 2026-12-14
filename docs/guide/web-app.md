# The web app

AudioPi's interface is a web app served by the device itself at
`http://audiopi.local` (or the device's address). Open it on a phone, a
tablet or a computer; there's nothing to install. AudioPi can also run on
a Linux computer itself, playing through its speakers: see
[AudioPi on a computer](./desktop-app.md).

## Layout

On a phone (the default layout) there's a bottom bar (Home, Library,
Search, Queue, Settings) with a mini player above it; tap the mini player
for Now playing. Plugins is the last row of the Settings page, and the
pages plugins add (Soulseek, Logs, Equalizer…) are listed on the Library
page. From 768 px wide, a sidebar and a player bar at the bottom take their
place; the sidebar lists Plugins and the plugins' pages too.

Every page has its own URL (`/library/albums/3`, `/settings/audio`), so the
back button, bookmarks and shared links work.

## Main screens

| Screen | What's there |
|---|---|
| Home | The player (cover, track, artist, album and year, seek bar, controls), recently played and recently added albums |
| Library | The sections (albums, artists, folders, genres, playlists, sources), recently played tracks and recently added albums. See [Library](./library.md) |
| Search | The library and every source that can search, in sections (artists, albums, tracks, playlists, stations), each result with its source's icon. See [Search](./search.md) |
| Now playing | The cover, track, source, the audio quality with the source's icon, seek bar, volume, shuffle and repeat, over a fluid background in the cover's colours |
| Queue | Up next in the real play order: drag to reorder, remove, jump, Save as playlist |
| Settings | A page per section: General, Theme, Network, Audio, Library, Notifications; Plugins is the last row on a phone |
| Plugins | Every plugin with Install / Uninstall, and the installed ones' status and settings |

## Playing things

Albums, folders, artists, genres, playlists and tracks all offer the same
actions, on a button row and in a menu (right-click on a computer,
long-press on a phone). **Play** replaces the queue and plays, **Shuffle**
replaces it with shuffle on, **Play next** inserts after the current item,
**Add to queue** appends, and **Add to playlist** adds to an existing
playlist or a new one.

Details in [Playback](./playback.md).

## Lock screen and notifications

On phones, the browser's Media Session support puts the title, artist,
cover and play/pause/next/previous on the lock screen and in the
notification area while AudioPi's tab is open.

AudioPi's own notifications (a scan finished, a plugin stopped working, a
phone connected) are under the bell icon and pop up in every open app; choose
which in **Settings → Notifications**. See [Notifications](./notifications.md).

## Now playing colours

When the playing track's cover changes, `audiopid` takes six colours from it,
whatever the source (a library album, an AirPlay sender's cover, a Spotify
cover), and the Now playing background fades to them. Nothing is stored:
only the latest palette is kept, in memory.

## Theme and language

Light or dark and the colour palette are device settings
(`appearance.mode`, `appearance.palette`): choosing them in Settings → Theme
changes them in every browser and the phone app. Automatic follows each
phone's or computer's own light or dark setting. The language (English,
Danish, French, German, Italian, Portuguese (Brazilian), Spanish and
Swedish) is stored per browser.

## Live, no polling

Everything that changes (the player, the queue, a library scan, the network,
plugins) arrives over a WebSocket as it happens. The app never polls, and
the device sends no per-second position ticks: the app moves the seek bar
itself from the last known position.

## Offline

The web app makes no requests outside the device: no web fonts, CDNs or
analytics. The one exception is cover art a source hands over as its own URL
(Spotify's covers), which the browser loads from that source.
