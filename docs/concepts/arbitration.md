# Hand-over and the audio switch

Only one source plays at a time. `ap-player` decides who holds the output;
the **audio switch** (`ap-audio`) makes that hold whatever the sources do.

## The rules

- A receiver that starts (Spotify Connect, AirPlay, Bluetooth) takes the
  output: AudioPi's queue pauses and is kept. "Starts" is the change to
  *active and playing*; a receiver that lost the output and goes on
  reporting that it plays doesn't take it back.
- Playing anything from AudioPi (`queue.replace`, `queue.jump`, play)
  pauses the receiver and takes the output back. Editing the queue doesn't.
- A receiver keeps the output while it's the active device in its app,
  paused too, and gives it back when another device is picked there.
- While a receiver holds the output, `player.state` is the receiver's:
  `external` is `true`, and `current`, the position, `volume`, `shuffle`,
  `repeat`, `has_previous` / `has_next` and `can_seek` are its own. The
  transport, seek, volume, shuffle and repeat commands go to it, as far as
  its capabilities allow; the rest are refused with `source_unavailable`.

## The audio switch

Every source's audio is a PipeWire stream, and only the holder's is heard.
`ap-audio` runs a PipeWire session on its own thread that mutes every other
source's stream through its `Props`, as soon as the stream appears or the
holder changes, and again if something else unmutes it (WirePlumber
restoring a saved state; its `node.stream.restore-props` is also off).

The player also pauses the source that lost the output, so its app shows it
paused, but the switch is what keeps it silent.

### Whose stream is it?

- `audiopid` starts every plugin with
  `PIPEWIRE_PROPS={ audiopi.source = "<id>" }`, which the programs it starts
  inherit (Soloist, shairport-sync), so their streams carry the tag.
- The engine tags the queue's stream `queue`.
- Audio a plugin's programs don't make is claimed by its manifest's
  `streams`: the Bluetooth plugin claims `device.api = "bluez5"`, the phone's
  stream made by PipeWire's Bluetooth plugin.
- Streams of no source are left alone.

## One volume

All sources share one volume, so the level stays the same at a hand-over:

- A receiver with the `volume` capability that takes the output is set to
  AudioPi's level (and mute). Changes made in its app become AudioPi's
  level. When the queue takes the output back, the engine gets that level.
- Before it plays, an active receiver (picked in its app) already follows
  AudioPi's level, so its app's slider shows it.
- A level reported within 3 s of the one just sent is treated as stale (or
  the receiver setting its own as its session starts, as Spotify Connect does
  at 100): it gets AudioPi's level again.
- A receiver without `volume` (AirPlay) is never set: its level becomes
  AudioPi's, and AudioPi's volume commands are refused while it holds the
  output.

Volume curves: the engine's volume is cubic (it scales the samples by `(v/100)³`), and so
is Soloist, so Spotify's number passes through unchanged. Bluetooth's
absolute volume (0–127) maps linearly to 0–100.

## Resuming a receiver

A receiver that held the output and was playing is remembered across
restarts. If it declares `resume`, it gets `Control::Resume` once it's back
and ready (within 2 minutes) while nothing else plays. None of the bundled
receivers can yet: Soloist can't sign in by itself after a restart, and with
AirPlay and Bluetooth the phone sends the audio.
