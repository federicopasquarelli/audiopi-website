# Bluetooth

The Bluetooth plugin does two things, each with its own switch on its page:

- **Bluetooth audio**, one way at a time. In **Receive** mode (the
  default), AudioPi is a Bluetooth speaker for your phone, tablet or
  computer. In **Send** mode, AudioPi plays to a Bluetooth speaker or
  headphones.
- **Remote control**: a Bluetooth remote's buttons control AudioPi.

Both are on by default. The radio is on, under the device's name (or the
**Bluetooth name** you set), while either is on. With both off nothing can
find AudioPi, connect or play, and connected devices are cut off.
Uninstalling also turns the radio off.

## Install

Open **Plugins** and install Bluetooth. Its install script adds BlueZ and
PipeWire's Bluetooth support, sets the device class to a loudspeaker, limits
the profiles to A2DP (stereo audio, no calls), lets AudioPi read Bluetooth
remotes' buttons and unblocks the radio.

## The page

- **Paired devices**: every paired device, connected ones first. Its ⋮
  menu has **Connect** (a speaker while sending, or a remote), **Disconnect**
  and **Forget**.
- **Search devices**, under the list, searches for 2 minutes (**Stop
  searching** ends it sooner). While it searches, **Available** lists the
  speakers and remotes it finds, each with **Pair**.
- **Bluetooth audio**: its switch, and **Mode** (Receive or Send) while
  it's on.
- **Remote control**: its switch, and **Remote volume step** while it's on.

## Receiving: AudioPi as a speaker

1. Press **Search devices**. AudioPi is visible for 2 minutes.
2. On your phone, open the Bluetooth settings and pick AudioPi. There's no
   PIN to type.
3. The phone is paired and trusted, so it reconnects by itself next time.

Then play anything on the phone with AudioPi as its speaker.

- Where the phone supports AVRCP, AudioPi shows the title, artist, album and
  position, and play, pause, next and previous work from AudioPi.
- The phone's absolute volume and AudioPi's are the same, in both directions.
- A device without remote control shows under its own name; pausing it from
  AudioPi disconnects it.

Outside a search, new phones can't pair.

## Sending: AudioPi to headphones

1. Set **Mode** to **Send**, under **Bluetooth audio**.
2. Turn the speaker or headphones on and put them in pairing mode, then press
   **Search devices**.
3. Press **Pair** on yours under *Available*. AudioPi pairs, trusts and
   connects it.

While it's connected, the speaker is the output: everything AudioPi plays
goes there, and goes back to the DAC when it disconnects.

::: warning Sending isn't tried on a Pi yet
It's tested with a simulated adapter. The headphones' own buttons, their
absolute volume and reconnecting to the last speaker by itself aren't done
yet either.
:::

## Remotes

A Bluetooth remote control (such as the Satechi R2) pairs from the same page,
in either mode, while **Remote control** is on. Its buttons control AudioPi:
play/pause, next, previous, stop, volume up and down, and mute. They work on
whatever is playing, including a phone or Spotify holding the output.

1. Put the remote in pairing mode (see its manual).
2. Press **Search devices**. The remote shows up under *Available*.
3. Press **Pair** on it. AudioPi pairs, trusts and connects it.

The remote stays paired. It disconnects when it goes to sleep and reconnects
by itself at the next press, so the first press after a while can take a
moment. **Remote volume step** sets how much one press of a volume button
changes the volume (1, 2 or 5 out of 100). Other buttons, such as arrows, do
nothing yet. With **Remote control** off, its buttons do nothing.

A remote connecting or disconnecting is a notification too (see below), so
you'll see one each time it goes to sleep and wakes up again.

::: warning Only the Satechi R2 has been tried
Other remotes are tested with a simulated adapter and input devices. In
Receive mode, the search only finds Bluetooth Low Energy remotes (most are);
a classic Bluetooth remote is found in Send mode.
:::

## Notifications

Any paired Bluetooth device connecting or disconnecting (a phone, a speaker
or a remote) is a [notification](./notifications.md), with its name:
switches **Device connected** and **Device disconnected**, both on. Nothing
is said for the devices already connected when AudioPi starts, nor while
Bluetooth audio is turned on or off or switches mode (for phones and
speakers), or Remote control is turned on or off (for remotes).

## Good to know

- Switching the mode disconnects what was connected the other way, and an
  audio link that goes the wrong way for the mode is dropped.
- Wi-Fi and Bluetooth share one radio on every Pi, so streaming over both at
  once can stutter, most of all on the Zero 2 W and 3B+. Keep Wi-Fi
  **Power saving** off (Settings → Network, the default): with it on,
  Bluetooth audio drops out and lags. A wired network helps too.
- The active codec (SBC, AAC, aptX, LDAC as PipeWire supports them) isn't
  shown yet.
