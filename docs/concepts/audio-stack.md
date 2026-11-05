# The audio stack

```
MPD ──────────┐
Soloist ──────┤
shairport ────┼──▶ PipeWire graph ──▶ ALSA ──▶ DAC (HAT · USB · built-in)
BT A2DP in ───┘          └───────────────────▶ BT A2DP out (headphones)
```

## PipeWire is the hub

- **Required:** Soloist only outputs to PipeWire (or PulseAudio), and
  PipeWire handles Bluetooth both ways and the switching between sources.
- PipeWire, WirePlumber and MPD run as **user services of the `audiopi`
  user** (linger on); `audiopid`, a system service, runs as that user too.
  The user units only run for `audiopi`, so an SSH login doesn't start a
  second PipeWire on the same card.
- **MPD** (`audiopi-mpd.service`, `/etc/audiopi/mpd.conf`) plays into
  PipeWire, so its config doesn't depend on the output. Its socket is
  `/run/audiopi/mpd.sock`; Debian's system-wide `mpd.service` is masked.
- WirePlumber ranks the Pi's own cards below any DAC and starts outputs at
  full level: volume is per stream.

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

- PipeWire's allowed rates include the DAC's, so the graph **follows the
  source's sample rate** instead of resampling.
- **Fixed rate** (`audio.sample_rate`): `audiopid` sets `clock.force-rate` in
  PipeWire's `settings` metadata, at once, for every source, and again
  whenever PipeWire comes back.
- **Mono** (`audio.mono`): a one-channel loopback sink, `audiopi.mono`, that
  is a WirePlumber *smart filter*. While enabled (`filter.smart.disabled` in
  WirePlumber's `filters` metadata), every stream is linked into it and its
  output to the default sink, so each stream is mixed down. Not bit-perfect
  while on.
- Volume at 100 % leaves the samples untouched.

## Planned

- **Direct ALSA mode** (`audio.mode = "direct"`): MPD opens the DAC directly,
  bypassing PipeWire; receivers are unavailable while MPD holds it.
- `format.bitperfect` in the player state, comparing the source format with
  what the ALSA device actually runs.
- Hardware mixer volume, crossfade, ReplayGain.
- **DSP:** PipeWire filter-chain for parametric EQ, crossover and room
  correction.
