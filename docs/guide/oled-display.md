# OLED display

This plugin shows what's playing on a small OLED screen wired to the Pi: the
song, its artist, album and track number, and how far it has got. It works
for any source (your library, Spotify, AirPlay, Bluetooth, SoundCloud,
Bandcamp or the radio).

## The display

The plugin is for SSD1309 displays, 128×64 pixels, with four pins
(I2C). They're sold as 1.3", 1.5" or 2.4" modules. Displays with an SSD1306 or
SH1106 chip aren't supported yet.

Wire it to the Pi's header with the Pi turned off:

| Display pin | Pi pin |
|---|---|
| VCC | 1 (3.3 V) |
| GND | 6 (ground) |
| SDA | 3 (GPIO 2, SDA) |
| SCL | 5 (GPIO 3, SCL) |

Match the wires by the labels printed next to the display's pins: many
modules have them in another order (GND, VDD, SCL, SDA). VDD and VCC are the
same pin.

A DAC HAT on the header usually leaves these pins free to share: the display
and the DAC's chip sit on the same bus at different addresses.

## Setting it up

1. Open **Plugins** and install OLED display.
2. If its card says to restart, restart AudioPi
   (**Restart**, under the power icon next to the bell). The first install turns I2C on, which takes a restart, unless
   something (often a DAC HAT) had turned it on already.
3. The display shows the device's name, then the song as soon as something
   plays.

## What it shows

```text
▶ [#3] ♫        1:23/4:05
Title of the song
Artist
Album · 1999
[██████░░░░░░░░░░░░░░░░░]
```

- The top line: playing or paused, the track number in a white box, a small
  icon of the source playing (the library, the radio, Spotify, Bluetooth,
  AirPlay…, the same as in the app), and the position. Radio streams have no length, so only the time played shows, with
  no bar.
- A line too long for the screen waits a moment, then scrolls.
- Shuffle and repeat show as small icons at the right of the progress bar
  when they're on (repeat one adds a `1`).
- What plays next takes the album's place, after a ⏭ icon (`#4 Title ·
  Artist`, with its track number when it has one), for the first 10 seconds of each song and its last 20. Only for
  AudioPi's own queue: Spotify, AirPlay and Bluetooth don't say what's next.
  Nothing shows at the end of the queue or with repeat one.
- When the volume changes, from the app or a phone playing to AudioPi, a
  volume bar (`VOL`) takes the progress bar's place, until 5 seconds after
  the last change.
- Letters the screen's font doesn't have (Cyrillic, Greek, Japanese…) are
  written in Latin letters.
- With nothing playing, it shows the device's name.

## Settings

In the plugin's card:

- Display address: 0x3C on most modules, 0x3D if yours has its address
  jumper moved. Many modules print it on the back as 0x78 (that's 0x3C) and
  0x7A (0x3D), the same addresses written another way.
- I2C bus: 1 is the header's pins 3 and 5. Leave it unless you've wired the
  display to another bus.
- Upside down: for a display mounted the other way up.
- Negative: a lit background with dark letters. More of the screen is lit,
  so it wears a little faster.
- Brightness: low, medium or high.
- Announce the next song: on by default; turn it off to keep the album on
  screen.
- Turn the screen off: after 1, 5 (the default), 15 or 60 minutes with
  nothing playing, or never. It comes back on with the music. OLED screens
  wear where they're lit, so leaving the same picture on for days marks them.

## If it stays dark

The card says what's wrong:

- No display answers: check the four wires (SDA and SCL are easy to swap)
  and the address. Some 2.42" modules only answer once the pad marked `D2` on
  the back is bridged with a drop of solder (a note in Chinese next to it says
  so). AudioPi keeps looking every 10 seconds, so the display appears once
  it's fixed.
- No I2C bus, or AudioPi can't use it: restart AudioPi to finish
  installing the plugin.
- The address is taken by a system driver: something else claimed that
  address, so set the display to its other address.
