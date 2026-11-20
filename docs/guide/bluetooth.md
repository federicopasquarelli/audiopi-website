# Bluetooth

The Bluetooth plugin works **one way at a time**, chosen on its card:

- **Receive** (the default): AudioPi is a Bluetooth speaker for your phone,
  tablet or computer.
- **Send**: AudioPi plays to a Bluetooth speaker or headphones.

Bluetooth is on, under the device's name, while the plugin is installed.
The **Bluetooth** switch on its card turns the radio off and on again
without uninstalling: while it's off nothing can find AudioPi, connect or
play, and a connected device is cut off. Uninstalling also turns the radio
off.

## Install

Open **Plugins** and install Bluetooth. Its install script adds BlueZ and
PipeWire's Bluetooth support, sets the device class to a loudspeaker, limits
the profiles to A2DP (stereo audio, no calls) and unblocks the radio.

## Receiving: AudioPi as a speaker

1. On the Bluetooth card, press **Pair a new device**. AudioPi is visible for
   **2 minutes**.
2. On your phone, open the Bluetooth settings and pick AudioPi. There's no
   PIN to type.
3. The first device to pair closes the window and is **trusted**, so it
   reconnects by itself next time.

Then play anything on the phone with AudioPi as its speaker.

- **Track and controls** come over AVRCP where the phone supports it: title,
  artist, album, position; play, pause, next and previous work from AudioPi.
- **One volume:** the phone's absolute volume is AudioPi's, both ways.
- A device without remote control shows under its own name; pausing it from
  AudioPi disconnects it.
- The card lists paired devices, connected first, each with **Disconnect**
  and **Forget**.

Outside the pairing window, new devices can't pair.

## Sending: AudioPi to headphones

1. Switch the card's **Bluetooth audio** setting to **Send**.
2. Turn the speaker or headphones on and put them in pairing mode, then press
   **Find speakers**. AudioPi looks for 1 minute.
3. Press **Connect** on yours under *Nearby*. AudioPi pairs, trusts and
   connects it.

While it's connected, the speaker **is the output**: everything AudioPi
plays goes there, and back to the DAC when it disconnects.

::: warning Sending isn't tried on a Pi yet
It's tested with a simulated adapter. Also not done yet: the headphones'
own buttons, their absolute volume, and reconnecting to the last speaker by
itself.
:::

## Notifications

A paired phone or speaker connecting or disconnecting is a
[notification](./notifications.md), with its name: switches **Device
connected** and **Device disconnected**, both on. Nothing is said for the
devices already connected when AudioPi starts, nor while Bluetooth is turned
on or off or switches mode.

## Good to know

- Switching the mode disconnects what was connected the other way, and an
  audio link that goes the wrong way for the mode is dropped.
- On the Zero 2 W and 3B+, Wi-Fi and Bluetooth share one radio: streaming
  over both at once can stutter. A wired network helps.
- The active codec (SBC, AAC, aptX, LDAC as PipeWire supports them) isn't
  shown yet.
