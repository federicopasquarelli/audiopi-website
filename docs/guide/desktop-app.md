# AudioPi on a computer

<Badge text="New" type="warning" />

AudioPi also runs on a desktop computer instead of a Raspberry Pi. It plays
your music folder through the computer's speakers, and you use the same
[web app](./web-app.md) in your browser, or from your phone on the same
network. An icon in the tray (the menu bar on a Mac) starts AudioPi, opens it, and shows what's
playing.

It runs on Linux and on Macs with Apple silicon (macOS 11 or later). The Mac
app is a first version, not yet tried on many Macs.

## Installing it on Linux

Download `audiopi-desktop-linux-x86_64.tar.gz` from the
[releases page](https://github.com/federicopasquarelli/audiopi-releases/releases),
then run:

```sh
tar xzf audiopi-desktop-linux-x86_64.tar.gz
audiopi-desktop/install.sh
```

AudioPi is installed for your user only (in `~/.local`, no root needed),
added to the applications menu, and started. It needs PipeWire, the sound
system of Ubuntu 24.04, Debian 13, Fedora 40 and later. The installer says
so if something is missing.

To remove it: `audiopi-desktop/install.sh --uninstall`. Your settings,
playlists and library index stay in `~/.local/share/audiopi`; delete that
folder to start over.

## Installing it on a Mac

1. Download `audiopi-desktop-macos-arm64.dmg` from the
   [releases page](https://github.com/federicopasquarelli/audiopi-releases/releases),
   open it and drag **AudioPi** to **Applications**.
2. Open AudioPi. macOS blocks it the first time, because the app isn't signed
   with an Apple developer account.
3. Go to **System Settings → Privacy & Security**, click **Open Anyway** next
   to AudioPi and confirm. From then on it opens normally.
4. If macOS asks whether AudioPi may accept incoming connections, allow it, so
   your phone can reach it.

AudioPi has no Dock icon: look for it in the menu bar. Spotify isn't
available on a Mac.

To remove it, quit AudioPi and delete it from Applications.

## Using it

- **Click the tray icon** to open AudioPi in your browser
  (`http://localhost:7680`).
- **Right-click it** for the menu: what's playing, Play/Pause, Previous,
  Next, the volume, Mute, **Start at login**, and **Quit**. Quit stops
  AudioPi; the queue is saved.
- **Media keys and the desktop's player**: the keyboard's play/pause, next
  and previous keys control AudioPi, and GNOME's and KDE's media controls
  (in the top bar or the system tray) show what's playing with its cover.
- **From a phone or another computer** at home, open
  `http://audiopi.local:7680` (or `http://<computer name>.local:7680`, or
  the computer's address). The phone app lists it on its address screen.

## Opening it on your phone

The first step of setup, on the computer, shows a QR code; it's also in
**Settings → General → Open on your phone**. Scan it with the phone's
camera:

- With the AudioPi app installed (Android), the app opens and connects to
  the computer.
- Without it, the phone's browser opens AudioPi.

The phone has to be on the same network as the computer, and the scan
needs the phone to have internet: the code goes through AudioPi's own
page, which sends the phone on to the computer's address (the address
never reaches that page). The first scan after a quiet spell can take up
to a minute. The address is written under the code too, to type in a
browser: the computer's name on the network (`audiopi.local:7680`, as the
app lists it), and its IP address to try if a browser can't open that
name.

The first time, AudioPi uses your Music folder as its library and scans it.
To use other folders, go to **Settings → Library**.

The icon shows in KDE Plasma, Ubuntu, Cinnamon, Xfce and most other desktops.
**GNOME** shows tray icons only with the
[AppIndicator extension](https://extensions.gnome.org/extension/615/appindicator-support/)
(Ubuntu has it already; Fedora and Debian don't). Without it, open AudioPi
from the applications menu, then go to `http://localhost:7680` in your
browser.

## Its name on the network

AudioPi gives the computer a second name on the home network, just for
itself: `audiopi.local`, so phones reach it at `http://audiopi.local:7680`.
The computer's own name doesn't change. To use another name, go to
**Settings → General → Network name**.

- If another device already has the name (an AudioPi Pi called `audiopi`,
  say), the card says so: choose another one.
- On Linux it needs avahi-daemon, the mDNS service most Linux desktops run.
  Without it the card says the name isn't announced; the computer's own
  address still works.
- On a Mac it uses macOS's own Bonjour: nothing to install.

## Plugins

**Settings → Plugins** lists the plugins that work on a computer: Spotify,
YouTube, SoundCloud, Bandcamp, Radio, Jellyfin, lyrics (LRCLIB),
MusicBrainz, the library organizer, Soulseek and AudioPi Anywhere. Install
them as on a Pi; nothing is installed on the computer itself. The ones that
only make sense on a Pi (Bluetooth, network shares, the display, the knob, the LED…) aren't
listed, and neither is AirPlay for now.

Spotify and YouTube take over the speakers as on a Pi: when one starts,
AudioPi's own playback pauses.

**AudioPi Anywhere** on a computer uses the computer's own private network
app instead of setting one up: install that app (the plugin's card links
to it) and sign in with it, and the card shows the address AudioPi has
from anywhere, ending in `:7680`. Signing in and out happens in that app,
not in AudioPi, and there's no HTTPS setting.

On a Mac, install the version from the app's website, not the App Store's:
AudioPi can't read the App Store version's address. The Mac's user also has
to be an administrator. Without either, the card says it can't read the
address, but AudioPi can still be reached from anywhere at the Mac's name
on your private network, ending in `:7680`.

**Firewall.** Phones find Spotify Connect and YouTube on the home network.
If your computer has a firewall on (Fedora's is on by default), open mDNS
(UDP 5353), SSDP (UDP 1900), YouTube's port (TCP 7681) and AudioPi's own
(TCP 7680) to your home network.

## What's different from a Pi

AudioPi plays through the computer's sound output, like any other
application: choose the speakers and set the overall volume in the
desktop's own sound settings. On a computer, AudioPi doesn't do:

- the Wi-Fi and setup hotspot (the computer's network is its own),
- the choice of audio output and the sample rate, mono and direct output
  settings,
- restarting or turning off the computer,
- the plugins that need a Pi (Bluetooth, network shares, the OLED display,
  the rotary knob, the power LED, the equalizer, system information, logs),
  and AirPlay for now.

::: warning Open to your home network
Like a Pi, AudioPi on a computer has no password yet: anyone on your
network can use it, including changing its library folders and editing
tags. Don't run it on a network you don't trust.
:::
