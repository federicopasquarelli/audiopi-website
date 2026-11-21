# Spotify Connect

AudioPi becomes a Spotify Connect device: pick it in the Spotify app on
your phone or computer and the music plays on AudioPi. It uses Spotify
Soloist, Spotify's official headless client for Linux and the Raspberry Pi.

## Set it up

1. Open **Plugins** in the menu and install Spotify.
   The first start downloads Soloist to the device (it's never shipped in
   AudioPi: Spotify doesn't allow redistributing it).
2. Create a Soloist API key on Spotify's developer dashboard. This needs a
   Spotify Premium account; once the key exists, Free and Premium users can
   both play to the device.
3. Paste the key into the Spotify card's **API key** field. It's stored in
   the device's secrets file and never shown again by the API.
4. In the Spotify app, open the device list and pick your AudioPi by its
   name.

The name in Spotify is the device's own, unless you give the card's
**Name in Spotify** field another one. **Cache size** (100 MB to 1 GB,
200 MB by default) is how much storage Spotify may use on the device.
Changing either restarts Soloist. The icon Spotify shows can't be changed.

## Using it

When Spotify starts playing, it takes the output: AudioPi's queue pauses
and is kept, and Now playing shows Spotify's track and cover. Play, pause,
next, previous, seek, shuffle and repeat in AudioPi are sent to Spotify.

The volume is shared. Spotify gets AudioPi's level when it takes over, and
the level you set in the Spotify app becomes AudioPi's, so the level stays
put at the switch. Playing anything from AudioPi pauses Spotify and takes
the output back.

While Spotify plays on AudioPi, the card shows **Disconnect**, which makes
AudioPi stop being the device in use. Pick it in the app to play again.

## Status

The card shows the plugin's status:

| Status | Meaning |
|---|---|
| Needs sign-in | No API key yet |
| Starting | Downloading or starting Soloist |
| Ready | AudioPi is in the Spotify app's device list |
| Error | Soloist keeps stopping, the build expired with no newer one out, or the download failed (the card says which) |
| Unavailable | No Soloist build for this processor |

## Updates and expiry

Each Soloist build runs for 90 days from its build date. The plugin checks
for a newer build daily and swaps it in at the next moment nothing plays. If a
build expires anyway, the plugin replaces it with a fresh download instead of
restarting it in a loop.

A [notification](./notifications.md) tells you when the build in use expires
within 14 days and no newer one is out yet, and again if it expires with
none newer (switch **Spotify Soloist expiring**). **Spotify Soloist updated**,
off by default, tells you each time a newer build is swapped in.

::: tip After a reboot
A Spotify Connect session lasts only while Soloist runs, so after a restart
AudioPi is in the device list again but not signed in until someone picks it
in the Spotify app, so Spotify doesn't resume by itself.
:::

Browsing Spotify's catalogue inside AudioPi isn't planned for v1. You
control Spotify from the Spotify app.
