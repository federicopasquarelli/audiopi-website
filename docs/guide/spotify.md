# Spotify Connect

AudioPi becomes a **Spotify Connect** device: pick it in the Spotify app on
your phone or computer and it plays there. It uses **Spotify Soloist**,
Spotify's own official headless client for Linux and the Raspberry Pi.

## Set it up

1. **Install the plugin:** open **Plugins** in the menu and install Spotify.
   The first start downloads Soloist to the device (it's never shipped in
   AudioPi: Spotify doesn't allow redistributing it).
2. **Create a Soloist API key** on Spotify's developer dashboard. This needs a
   Spotify **Premium** account; once the key exists, Free and Premium users can
   both play to the device.
3. **Paste the key** into the Spotify card's **API key** field. It's stored in
   the device's secrets file and never shown again by the API.
4. In the Spotify app, open the device list and pick your AudioPi by its
   name.

The name in Spotify is the device's own, unless you give the card's
**Name in Spotify** field another one. **Cache size** (100 MB to 1 GB,
200 MB by default) is how much storage Spotify may use on the device.
Changing either restarts Soloist. The icon Spotify shows can't be changed.

## Using it

- When Spotify starts playing, it **takes the output**: AudioPi's queue
  pauses and is kept, and Now playing shows Spotify's track and cover.
- **Controls go both ways:** play, pause, next, previous, seek, shuffle and
  repeat from AudioPi go to Spotify.
- **One volume:** Spotify gets AudioPi's level when it takes over, and the
  level you set in the Spotify app becomes AudioPi's. Nothing jumps at the
  switch.
- **Playing anything from AudioPi** pauses Spotify and takes the output back.
- **Disconnect** on the card (shown while Spotify plays on AudioPi) makes
  AudioPi stop being the device in use; pick it in the app to play again.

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

Each Soloist build runs for **90 days** from its build date. The plugin checks
for a newer build daily and swaps it in at the next moment nothing plays. If a
build expires anyway, it's replaced by a fresh download, never restarted in a
loop.

You're told in the [bell](./notifications.md) when the build in use expires
within 14 days and no newer one is out yet, and again if it expires with
none newer (switch **Spotify Soloist expiring**). **Spotify Soloist updated**,
off by default, tells you each time a newer build is swapped in.

::: tip After a reboot
A Spotify Connect session lasts only while Soloist runs, so after a restart
AudioPi is in the device list again but not signed in until someone picks it
in the Spotify app. That's why Spotify doesn't resume by itself.
:::

Browsing Spotify's catalogue inside AudioPi isn't planned for v1: Spotify is
controlled from the Spotify app.
