# The audio stack

```
audiopid ─────┐  (its engine: the queue)
Soloist ──────┤
shairport ────┼──▶ PipeWire graph ──▶ ALSA ──▶ DAC (HAT · USB · built-in)
BT A2DP in ───┘          └───────────────────▶ BT A2DP out (headphones)
```

## PipeWire is the hub

- PipeWire is required: Soloist only outputs to PipeWire (or PulseAudio),
  and PipeWire handles Bluetooth in both directions and the switching
  between sources.
- PipeWire and WirePlumber run as user services of the `audiopi` user
  (linger on); `audiopid`, a system service, runs as that user too. The
  user units only run for `audiopi`, so an SSH login doesn't start a second
  PipeWire on the same card.
- The queue plays on `audiopid`'s own engine (below), one PipeWire stream,
  so nothing about it depends on the output.
- WirePlumber ranks the Pi's own cards below any DAC and starts outputs at
  full level: volume is per stream.

## AudioPi's engine

The queue plays on an engine inside `audiopid` (`ap-engine`), not a player
program of its own. It replaced MPD in December 2026: about 80 MB less
memory on a Pi 5, one process fewer, nothing GPL.

- **Decoding** with Symphonia (pure Rust): FLAC, WAV, AIFF, MP3, Vorbis,
  AAC-LC and ALAC, and Opus through Debian's libopus. Files, `http(s)`
  streams, live HLS radio.
- **Other formats** (HE-AAC, which many radio stations use, APE, WavPack,
  Musepack, Speex) play through ffmpeg when it's installed
  (`sudo apt install ffmpeg`). AudioPi doesn't install it. ffmpeg runs as
  a process of its own, so nothing GPL is linked. Without it those files
  are skipped as not supported, and HE-AAC stations play without their
  high band (duller).
- **Gapless**: the next track is opened ahead and its samples follow the
  current one's in the same stream. **Crossfade** mixes the two, also into
  a stream. **ReplayGain** (and Opus's own gains) scales the samples as
  they're decoded. **Fades** on pause, resume, skip and stop.
- **Volume** is a cubic gain on the samples, exactly 1 at 100 %, so
  playback at full volume is bit-perfect.
- **Streams** are fetched ahead on a thread of their own: a slow server
  never blocks the player. When no server answers (no network yet at
  boot), the item is tried again every 3 s, up to 10 times.

## Choosing the output

`audio.output` is `builtin`, `usb` or `hat:<name>`. `config.txt` includes
`audiopi.txt` on the boot partition, which holds the output's lines: a HAT's
`dtoverlay=`, and `dtparam=audio=off` for any DAC so it's the only card.

`audiopid` can't write the boot partition itself. It writes the lines to
`/data/state/boot/audiopi.txt`, and a root path unit
(`audiopi-boot-config`) copies them over, letting through only
`dtparam=audio=on|off` and a `dtoverlay=` for an overlay that exists. The
output works after a reboot, which `audiopid` asks logind for (allowed by
polkit).

## Bit-perfect

- PipeWire's allowed rates include the DAC's, so the graph follows the
  source's sample rate instead of resampling.
- For a fixed rate (`audio.sample_rate`), `audiopid` sets
  `clock.force-rate` in PipeWire's `settings` metadata at once, for every
  source, and again whenever PipeWire comes back.
- Mono (`audio.mono`) is a one-channel loopback sink, `audiopi.mono`, set
  up as a WirePlumber *smart filter*. While it's enabled
  (`filter.smart.disabled` in WirePlumber's `filters` metadata), every
  stream is linked into it and its output goes to the default sink, so each
  stream is mixed down. Playback isn't bit-perfect while it's on.
- Volume at 100 % leaves the samples untouched.
- Direct output (`audio.direct`) holds all of the above: the player keeps
  the volume at 100 and refuses changes (`volume_fixed`), drops crossfade,
  ReplayGain and fades, and the audio switch sets `clock.force-rate` to 0
  and disables every smart filter (the mono mix, the equalizer's) in
  WirePlumber's `filters` metadata. It stays on PipeWire, so receivers
  keep working: the only conversion left is from the engine's 32-bit float
  samples to the card's integer format, exact for up to 24 bits.
- With direct output, `bitperfect` in the player state compares the
  engine's format with what the open ALSA device runs at
  (`/proc/asound/card*/pcm*p/sub*/hw_params`), 1.5 s after each change of
  format or start.

## Planned

- Hardware mixer volume.
- DSP with PipeWire's filter-chain, for parametric EQ, crossover and room
  correction.
