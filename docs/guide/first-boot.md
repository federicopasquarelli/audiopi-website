# First boot and setup

AudioPi is set up from a phone's browser. No keyboard, screen or terminal is
needed.

## 1. Network

- **With a cable** plugged in, AudioPi uses it.
- **Otherwise**, if no saved Wi-Fi network comes up within 30 seconds,
  AudioPi opens an open hotspot called **`AudioPi-Setup-XXXX`** (the last four
  hex digits of its Wi-Fi MAC address) at `10.42.0.1`.

Join that hotspot from your phone. It's a **captive portal**: the phone shows
AudioPi's setup page as the "sign in to network" page, or you can open any
web address and land there.

::: details How the hotspot behaves
- The radio can't scan while it is the hotspot, so networks are scanned just
  before it opens; the wizard shows that list, plus "Other network" for a
  hidden one.
- The hotspot closes as soon as the device is online by cable or Wi-Fi, and
  opens again after 30 s offline.
- With a Wi-Fi network saved, it waits 2 minutes before opening. Then, once a
  minute, it disappears for a few seconds to look for that network, and joins
  it if it's back (a router that boots after the device). It doesn't while
  your phone has the setup page open on the hotspot.
- If the Wi-Fi goes away while AudioPi is running (the router is off or
  rebooting), the hotspot doesn't open: AudioPi joins the network again as
  soon as it's back. If that network is gone for good, restart AudioPi to get
  the hotspot.
- A Wi-Fi profile is saved only once it has connected, so a wrong password
  leaves nothing behind.
:::

## 2. The wizard

The wizard shows instead of the app until it's finished. Each step has its
own URL (`/setup#wifi`), so the browser's back button works.

| Step | What you choose |
|---|---|
| **Language** | English, Danish, French, German, Italian, Portuguese (Brazilian), Spanish and Swedish. It's per browser, like the theme |
| **Wi-Fi** | A network from the list and its password. Shown only when the device had no connection (it's on its hotspot). The device then joins it, and the phone follows to `http://audiopi.local`; on a wrong password the hotspot comes back with the reason |
| **Name** | The device's name, also used for Spotify, AirPlay and Bluetooth |
| **Audio output** | Built-in, USB DAC or a DAC HAT from the list. A HAT needs a reboot, which the wizard offers |
| **Music** | Folders on the device to use as the library (a USB drive's folder, for example), or skip |
| **Done** | The library scan starts in the background and the home screen appears at once |

Planned steps: services (Spotify API key, Soulseek…), an optional UI
password, HAT detection by EEPROM and a test tone.

Run the wizard again from **Settings → About → Run setup again** (it clears
`setup.completed`).

## Preseed <Badge text="planned" type="warning" />

Placing an `audiopi.toml` on the boot partition before AudioPi first starts will skip
the wizard steps it covers. It's validated, merged into
`/data/config/audiopi.toml` and deleted, so secrets such as the Wi-Fi
password don't stay on the FAT partition.

```toml
[device]
name = "Living room"

[network.wifi]
ssid = "Home"
password = "…"

[audio]
output = "hat:hifiberry-dacplus"
```
