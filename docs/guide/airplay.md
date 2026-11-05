# AirPlay

AudioPi shows up in the **AirPlay menu** of iPhones, iPads and Macs on the
same network. It's classic AirPlay, through Debian's shairport-sync.

## Set it up

Open **Plugins** and install AirPlay. Its install script adds shairport-sync
and pipewire-alsa from Debian. Then pick AudioPi in the AirPlay menu of any
Apple device: from Control Center, the Music app, or any app with an AirPlay
button.

## Using it

- **What's shown:** the track, artist, album, cover and progress, as the
  sending app gives them (the sender's name when an app sends no metadata).
- **Control is the sender's.** Play, skip and the volume are controlled from
  the Apple device. AudioPi's own volume buttons are refused while AirPlay
  plays; the level you set on the sender becomes AudioPi's.
- **Pause** from AudioPi pauses the sender when it takes remote control,
  otherwise it ends the AirPlay session (the device stays in the AirPlay menu).
- **Playing anything from AudioPi** takes the output back the same way.

## Classic, not AirPlay 2

Debian Trixie's shairport-sync is built without AirPlay 2, so AudioPi uses
classic AirPlay as it is. Apple devices still play to classic receivers. What
you don't get: grouping with HomePods and other AirPlay 2 speakers, adding
the device to the Home app, AirPlay 2's shorter delay. How and when to add
AirPlay 2 is an [open question](../project/open-questions.md).

::: details Only over IPv4
AudioPi announces itself over mDNS on IPv4 only: some AirPlay senders (Linux
PCs with PipeWire 1.0) find the device at its IPv6 link-local address and
can't connect to it.
:::
