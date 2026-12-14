# AirPlay

AudioPi shows up in the AirPlay menu of iPhones, iPads and Macs on the
same network. It's classic AirPlay, through Debian's shairport-sync.

## Set it up

Open **Plugins** and install AirPlay. Its install script adds shairport-sync
and pipewire-alsa from Debian. Then pick AudioPi in the AirPlay menu of any
Apple device: from Control Center, the Music app, or any app with an AirPlay
button.

It's listed under the device's name, unless you give the card's **Name in
AirPlay** field another one (at most 50 bytes are announced). Changing
either restarts shairport-sync, which ends a session that's playing.

## Using it

AudioPi shows the track, artist, album, cover and progress as the sending
app gives them, or the sender's name when an app sends no metadata.

Play, skip and the volume are controlled from the Apple device. AudioPi
refuses its own volume buttons while AirPlay plays, and the level you set on
the sender becomes AudioPi's. **Pause** in AudioPi pauses the sender if it
accepts remote control; otherwise it ends the AirPlay session (the device
stays in the AirPlay menu). Playing anything from AudioPi ends the session
the same way and takes the output back.

## Classic AirPlay only

Debian Trixie's shairport-sync is built without AirPlay 2, so AudioPi uses
classic AirPlay. Apple devices still play to classic receivers, but you
can't group AudioPi with HomePods and other AirPlay 2 speakers, add it to
the Home app, or get AirPlay 2's shorter delay. How and when to add
AirPlay 2 is an [open question](../project/open-questions.md).

::: details Only over IPv4
AudioPi announces itself over mDNS on IPv4 only: some AirPlay senders (Linux
PCs with PipeWire 1.0) find the device at its IPv6 link-local address and
can't connect to it.
:::
