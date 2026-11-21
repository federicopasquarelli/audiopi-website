# Logs

This plugin shows, in the web app, what AudioPi and the services it runs on
have written to the system's log. It helps when something doesn't play, a
drive isn't found or a plugin won't sign in, and you can send the lines with
a problem report.

## Setting it up

Open **Plugins** and install Logs. Then restart AudioPi once
(**Settings → General → Restart**): it can read the system's log from its
next start. Until then the page says so.

Open it from the menu (**Logs**; on a phone, in the Library page's list).

## What it shows

Pick a service, or **All services** to see everything in order:

| Service | What it is |
|---|---|
| AudioPi | AudioPi itself: the player, the library, the network, the API |
| Plugins | Each plugin's own lines, marked with the plugin's name |
| Music player (MPD) | What plays AudioPi's queue |
| Sound (PipeWire), Sound routing (WirePlumber) | The sound system and what goes to the output |
| Network | NetworkManager and Wi-Fi |
| Bluetooth | BlueZ (once the Bluetooth plugin is installed) |
| File sharing (Samba) | The file server (once Network shares is installed) |
| Installs and drives | Plugins being installed, USB drives mounted, the boot settings written |
| System (kernel) | The Linux kernel: USB devices, sound cards, the SD card |

The newest lines are at the top. **Level** shows only warnings and errors, or
only errors; the search box keeps the lines with those words. **Show older
lines** at the bottom goes further back. While the page is open, new lines
appear as they're written.

**Download** (top right) saves the lines you see as a text file, oldest
first.

AudioPi doesn't keep the log on the SD card, so it starts again at every
restart. When you're chasing a problem, read it before restarting.

## Removing it

Uninstalling takes away AudioPi's access to the system's log again (from
its next start).
