# System information

This plugin shows your AudioPi's model and processor, the software it runs,
how busy and how warm the processor is, the fan and the power supply, memory
and storage, network traffic, and what each sound card is playing.

## Setting it up

Open **Plugins** and install System information. It needs nothing else.
Open it from the Plugins page to see the values.

## What it shows

| Card | Values |
|---|---|
| Device | Model (Raspberry Pi 5 Model B…), chip (Broadcom BCM2712), cores (4 × Cortex-A76), architecture |
| Software | AudioPi's version, the operating system, the Linux kernel, the network name, how long it has been running |
| Processor | Load, speed, temperature, the fan (Pi 5 with its cooler), the power supply |
| Memory | Memory and swap in use, with a bar |
| Storage | Space used on the system, the data folder and each USB drive |
| Wi-Fi, Ethernet | Signal (Wi-Fi), receiving and sending speed, data received and sent since it started |
| Sound cards | Each card, and what it's playing: sample rate, format and channels |

The values update every 2 seconds while the page is open. When it's closed,
the plugin reads only the few values its warnings need (below), every 30
seconds. These values show as a warning:

- A temperature of 80 °C or more. The Pi slows itself down to cool off; give
  it air, or a heatsink or fan.
- A power supply that's too weak. The Pi gets less than 5 V, which can cause
  dropouts and SD card errors; use a power supply made for your model.
- Memory or storage with less than a tenth left.
- A Wi-Fi signal weaker than −75 dBm. Streams may break up; move the Pi or
  the router, or use a cable.

### Warnings when the page is closed

Every 30 seconds, whether the page is open or not, the plugin also reads the
values that say something's wrong and posts a [notification](./notifications.md):

| Switch | When |
|---|---|
| Power supply too weak | The Pi's firmware reports under-voltage |
| Processor too hot | It reaches 80 °C; again only after it cooled below 70 °C |
| Storage almost full | The system's or the data folder's storage has less than 5 % free; again only after it's back above 10 % (USB drives aren't watched) |

Each one is posted at most once an hour, however often the problem comes
and goes.

The sound card line shows what the card really receives. With
**Settings → Audio → Sound** following the source, a CD-quality file plays at
44100 Hz; if it shows another rate, something on the way converts it.

Lines for what a board doesn't have are left out: there's no fan line
without a fan, and no power line on boards whose firmware doesn't report it.
