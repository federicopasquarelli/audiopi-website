# System information

See what your AudioPi is and how it's doing: its model and processor, the
software it runs, how busy and how warm the processor is, the fan and the
power supply, memory and storage, network traffic, and what each sound card
is playing.

## Setting it up

Open **Plugins** and install **System information**. It needs nothing else.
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

The values update every 2 seconds **while the page is open**; while it
isn't, the plugin only reads the few values its warnings need (below), every
30 seconds. A
value worth a look shows as a warning:

- **Temperature** at 80 °C or more: the Pi slows itself down to cool off.
  Give it air, or a heatsink or fan.
- **Power supply too weak**: the Pi gets less than 5 V, which can cause
  dropouts and SD card errors. Use a power supply made for your model.
- **Memory** or **storage** with less than a tenth left.
- **Wi-Fi signal** weaker than −75 dBm: streams may break up. Move the Pi
  or the router, or use a cable.

### Warnings when the page is closed

Every 30 seconds, page open or not, the plugin also reads the few values
that say something's wrong, and tells you in the [bell](./notifications.md):

| Switch | When |
|---|---|
| Power supply too weak | The Pi's firmware reports under-voltage |
| Processor too hot | It reaches 80 °C; again only after it cooled below 70 °C |
| Storage almost full | The system's or the data folder's storage has less than 5 % free; again only after it's back above 10 % (USB drives aren't watched) |

Each is told at most once an hour, however often it comes and goes.

The sound card line shows what the card really receives. With
**Settings → Audio → Sound** following the source, a CD-quality file plays at
44100 Hz; if it shows another rate, something on the way converts it.

What a board doesn't have isn't shown: no fan line without a fan, no power
line on boards whose firmware doesn't report it.
