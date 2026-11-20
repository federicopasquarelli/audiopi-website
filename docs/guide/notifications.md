# Notifications

AudioPi tells you when something happened that you may want to know about: a
library scan finished, the queue played to its end, a plugin stopped working,
the power supply is too weak, a Bluetooth phone connected.

## Where they show

- **The bell**: in the sidebar on a tablet or computer, at the top of Home
  on a phone. It counts the unread ones; open it to read them, mark them all
  read or clear them. Tapping one takes you where it's about (the queue, a
  plugin's page, the library settings).
- **A pop-up** in every app that's open as it arrives, with a button to the
  same place.

They're kept on the device (the newest 200), so every phone and computer
sees the same list: read them on one, they're read on all of them. Nothing
reaches a phone whose AudioPi tab is closed: there are no push
notifications.

## Choosing which

**Settings → Notifications** (`/settings/notifications`) has a switch for
each kind, the system's first, then one card for each installed plugin that
has any. A kind you turn off isn't posted at all: it doesn't reach the bell
or any pop-up. Your choices are kept with the other settings, and a
plugin's are kept when you uninstall it, for when you install it again.

### The system's

| Switch | On by default | When |
|---|---|---|
| Library scan finished | ✓ | A scan of the music library ends, with what it added, changed and removed, or fails. Not for the scan at start when it found nothing new |
| Queue finished | ✓ | The queue played to its end by itself (not when you press stop) |
| Queue changed | | Tracks were added, removed or moved, from any app; once a burst of changes is over, so adding an album is one notification |
| Tracks skipped | ✓ | Tracks in the queue couldn't be played (a missing file, a stream that failed) and were skipped |
| Plugin installed | ✓ | A plugin you installed is ready |
| Plugin problems | ✓ | A plugin couldn't be installed, uninstalled or set up, or stopped working |
| Settings reset | ✓ | At start, the settings file couldn't be read: AudioPi started with its defaults and kept the old file aside |

### Plugins'

| Plugin | Switches |
|---|---|
| [Bluetooth](./bluetooth.md) | Device connected, Device disconnected |
| [System information](./system-info.md) | Power supply too weak, Processor too hot, Storage almost full |
| [Spotify](./spotify.md) | Spotify Soloist expiring; Spotify Soloist updated (off) |
| Soulseek | Downloads finished or failed, folders finished, new messages, the connection lost or back; someone downloaded from you and searches finished (both off) |

Plugins add their own: writing one, see [Notifications](../plugins/notifications.md).
