# Network

AudioPi uses NetworkManager. **Settings → Network** shows the connection and
lists Wi-Fi networks.

## Wi-Fi

To join a network, pick it from the list and type its password (not asked
for an open or saved one). The device answers at once and joins in the
background; if you were on its hotspot, your phone loses the connection
right after. The network is saved only once the join succeeds. If it fails
(wrong password, not found), the reason is shown and the hotspot reopens if
it was open.

**Forget** deletes everything saved for a network. If it's the network in
use, the device leaves it at once.

**Scan** looks for networks again. The radio can't scan while the hotspot is
open, so the list then is the one from before it opened.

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
