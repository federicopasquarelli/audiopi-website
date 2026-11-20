# Writing a receiver

A receiver is a program other devices play to (Spotify Connect, AirPlay).
Its audio goes straight into PipeWire, never through `audiopid`. The plugin
supervises the program and reports what's playing:

```rust
use ap_source::{Actions, AudioFormat, Item, PlaybackStatus, SourcePlayback};

self.host.playback(true, SourcePlayback {
    status: PlaybackStatus::Playing,
    item: Some(item),
    position_ms: 42_000,
    position_ts: now_ms,         // Unix epoch ms at which position_ms was true
    volume: Some(70),            // AudioPi's 0–100 scale, if it has a volume
    actions: Actions { pause: true, seek: true, next: true, previous: true, ..Actions::default() },
    // What its audio arrives in, if it knows (a Bluetooth link's codec):
    // shown as the player's format. Leave it out when the audio plays
    // through AudioPi's player (the `player` permission).
    format: Some(AudioFormat { codec: Some("aptx".into()), sample_rate: 44_100, bits: None, channels: 2 }),
    ..SourcePlayback::default()
});
```

## Active and playing

- `active: true` (the first argument) means "this device is the one the app
  plays on". When it's active **and starts playing**, the player hands the
  output over: MPD pauses, `PlayerState.external` shows the receiver's
  playback, and the app's controls are forwarded. Send `active: false` when
  the session ends.
- Don't send position ticks: report `position_ms` with its `position_ts`.
- `actions` says what's allowed **right now**; the app greys out the rest.

## Controls

Controls arrive as `control` calls, only for the capabilities in the
manifest:

| Capability | Controls |
|---|---|
| `transport` | `play`, `pause`, `next`, `previous` |
| `seek` | `{"type": "seek", "value": <ms>}` |
| `volume` | `{"type": "volume", "value": 0–100}` |
| (any) | `shuffle` (bool), `repeat` (`off` / `all` / `one`) |
| `resume` | `{"type": "resume"}` after a restart |

Convert to the program's own volume curve in the plugin.

## Losing the output

Only the source holding the output is heard. When another source takes it,
the plugin gets a `pause` control: pause if the program can, so its app shows
it paused. Either way `audiopid` mutes its audio in PipeWire until it holds
the output again. See [Hand-over](../concepts/arbitration.md).

## Volume is shared

- **With `volume`:** the receiver gets AudioPi's level when it takes over,
  and its app's changes (reported in `volume`) become AudioPi's.
- **Without `volume`:** the sender's level still becomes AudioPi's, but
  AudioPi never pushes a level to it (AirPlay works this way).

## Whose audio is it?

`audiopid` starts the plugin with
`PIPEWIRE_PROPS={ audiopi.source = "<id>" }`, which every program it starts
inherits, so their PipeWire streams carry the tag. **Don't clear the
environment** of the programs you start, or set `PIPEWIRE_PROPS` yourself.

Audio your programs don't make (a phone's Bluetooth audio, made by PipeWire's
Bluetooth plugin) is claimed in the manifest:

```toml
streams = [{ "device.api" = "bluez5" }]
```

## Resuming after a restart

A receiver that can take its playback back by itself (become the active
device again, without the phone) declares `resume`. If it was playing when
AudioPi restarted and `playback.resume` is on, it gets `{"type": "resume"}`
once it's `Ready`: become active and play where it was; if it can't yet
(still signing in), hold the request until it can. None of the bundled
receivers can: receivers whose audio the phone sends (AirPlay, Bluetooth)
don't declare it.
