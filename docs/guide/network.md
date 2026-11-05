# Network

AudioPi uses NetworkManager. **Settings → Network** shows the connection and
lists Wi-Fi networks.

## Wi-Fi

- **Join** a network from the list with its password (left out for an open
  or saved one). The device answers at once and joins in the background; if
  you were on its hotspot, your phone loses the connection right after.
  - On success, the network is **saved** (only then).
  - On failure (wrong password, not found), the reason is shown and the
    hotspot reopens if it was open.
- **Forget** a network: everything saved for it is deleted. If it's the
  network in use, the device leaves it at once.
- **Scan** again for networks. While the hotspot is open the radio can't
  scan, so the list is the one from before it opened.

## The setup hotspot

When the device has been offline for 30 seconds (no cable, no Wi-Fi), it
opens the open hotspot `AudioPi-Setup-XXXX` at `10.42.0.1`, with a captive
portal that shows the setup wizard. It closes as soon as the device is online
some other way. See [First boot](./first-boot.md).

## Finding the device

AudioPi announces itself over mDNS: open `http://audiopi.local`. If your
network doesn't do mDNS, use the address your router gave it.

## Not yet

SMB and NFS network shares as library folders, a fixed IP address, and
sharing settings.
