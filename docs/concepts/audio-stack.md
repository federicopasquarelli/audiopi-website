# The audio stack

```
MPD ──────────┐
Soloist ──────┤
shairport ────┼──▶ PipeWire graph ──▶ ALSA ──▶ DAC (HAT · USB · built-in)
BT A2DP in ───┘          └───────────────────▶ BT A2DP out (headphones)
```

## PipeWire is the hub

- PipeWire is required: Soloist only outputs to PipeWire (or PulseAudio),
  and PipeWire handles Bluetooth in both directions and the switching
  between sources.
- PipeWire, WirePlumber and MPD run as user services of the `audiopi`
  user (linger on); `audiopid`, a system service, runs as that user too.
  The user units only run for `audiopi`, so an SSH login doesn't start a
  second PipeWire on the same card.
- MPD (`audiopi-mpd.service`, `/etc/audiopi/mpd.conf`) plays into
  PipeWire, so its config doesn't depend on the output. Its socket is
  `/run/audiopi/mpd.sock`; Debian's system-wide `mpd.service` is masked.
- WirePlumber ranks the Pi's own cards below any DAC and starts outputs at
  full level: volume is per stream.
- MPD has a second output, `AudioPi browser`: an `httpd` output sending
  uncompressed WAV (48 kHz/24-bit) on the loopback only, off by default.
  While a browser listens (`GET /api/v1/player/stream`, which `audiopid`
  relays), `audiopid` turns it on and MPD's PipeWire output off, so the
  speakers are silent; it switches back 3 s after the last listener leaves.
  Receivers (Spotify, AirPlay, Bluetooth) don't go through MPD, so they
  stay on the speakers.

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

## Planned

- Direct ALSA mode (`audio.mode = "direct"`): MPD opens the DAC directly,
  bypassing PipeWire; receivers are unavailable while MPD holds it.
- `format.bitperfect` in the player state, comparing the source format with
  what the ALSA device actually runs.
- Hardware mixer volume.
- DSP with PipeWire's filter-chain, for parametric EQ, crossover and room
  correction.
