# Audio output

## Choosing the output

**Settings → Audio → Output** (also a wizard step):

| Choice | `audio.output` | |
|---|---|---|
| Built-in audio | `builtin` | The headphone jack (where there is one) and HDMI |
| USB DAC | `usb` | A class-compliant USB audio device |
| A DAC HAT | `hat:<name>` | From the list of supported HATs, by maker |

A choice is written to the boot configuration
(`/boot/firmware/audiopi.txt`, included from `config.txt`): a HAT's
device-tree overlay, and the built-in audio turned off for any DAC, so it's
the only sound card.

### Restarting

A new output works **after a reboot**. While one is needed, a banner with
**Restart now** shows above every page and the Settings tab has a warning
badge. Choosing the output the system booted with again clears it.

The card then shows the output's status:

| Status | Meaning |
|---|---|
| Applying | Writing the boot configuration |
| Restart needed | Written; works after a restart |
| Active | A sound card of that kind is there |
| Not detected | Restarted, but no such card: the HAT isn't seated, the USB DAC is unplugged, or the wrong HAT was chosen |
| Failed | The reason is shown |

**Settings → General → Power** has Restart and Shut down, each confirmed.

## Sound

**Settings → Audio → Sound**. Both apply at once, to every source.

| Setting | Default | |
|---|---|---|
| **Sample rate** (`audio.sample_rate`) | Follow the source (`0`) | `0` lets the output follow each track's own rate, bit-perfect when the DAC supports it. A fixed rate (44.1–192 kHz) holds the output there and resamples everything to it: for DACs that click or drop out when the rate changes |
| **Mono** (`audio.mono`) | Off | Mixes both channels into one, played on every speaker: for a single speaker, or a room with the speakers far apart. Not bit-perfect while on |

## Bit-perfect playback

Everything plays through PipeWire, which follows the source's sample rate
instead of resampling. With the volume at 100 and no ReplayGain, mono or
fixed rate, the samples reach the DAC unchanged. More in
[Concepts → Audio stack](../concepts/audio-stack.md).

## Not yet

HAT detection by its EEPROM, a test tone, hardware mixer volume, direct ALSA
mode (MPD straight to the DAC, bypassing PipeWire), parametric EQ and room
correction.
