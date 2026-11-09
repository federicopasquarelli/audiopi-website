# Network and the hotspot

`ap-net` is a supervisor over a `Backend`: NetworkManager over D-Bus (zbus)
on the device, `FakeBackend` in development and tests, `NoBackend` where the
network isn't AudioPi's to manage.

## The supervisor

- **Online** by cable or Wi-Fi: nothing to do.
- **Offline for 30 s** with Wi-Fi: networks are scanned, then the open
  hotspot `AudioPi-Setup-XXXX` opens at `10.42.0.1` (NetworkManager's shared
  mode). The radio can't scan while it's the hotspot, so the list from just
  before is kept.
- **Back online:** the hotspot closes.
- **A saved network:** at start the hotspot waits 2 minutes instead of 30 s.
  Then, once a minute, it steps aside for a scan of a few seconds: a saved
  network in range is joined at once (a router that boots after the device),
  otherwise the hotspot opens again straight away. Not while a phone has the
  setup page open on the hotspot: its WebSocket holds the hotspot
  (`Network::hold_hotspot`), and the server pings it every 15 s so a phone
  that left stops holding it after 30 s.
- **An outage:** once the device has been online since it started, losing a
  saved Wi-Fi network never opens the hotspot. While it's the hotspot the
  radio can't see the router, so it stays with NetworkManager, which joins the
  network again as soon as it's back (it never stops retrying:
  `connection.autoconnect-retries=0` in `os/`).

## Joining safely

The hotspot and new Wi-Fi profiles are added **volatile**. A profile is
written to disk (`/data/network/connections`) only once it has connected, so
a wrong password leaves nothing behind. A failed join reports
`wrong_password`, `not_found` or `failed` and reopens the hotspot.

## The captive portal

dnsmasq (NetworkManager's shared mode, with AudioPi's captive DNS config)
answers every name with `10.42.0.1`. `audiopid` redirects hotspot clients
asking for another host to itself, so phones show the setup wizard as the
network's sign-in page.

## Permissions

`audiopid` runs unprivileged; a polkit rule lets its user manage
NetworkManager connections. Everything it needs on the device is in `os/`:
the package list, the NetworkManager config, the captive DNS config and the
polkit rule.

## mDNS

avahi-daemon announces `audiopi.local`, the AirPlay service and the SMB
shares, over **IPv4 only** (and no IPv6 address published over IPv4): some
AirPlay senders find the device at its IPv6 link-local address and can't
connect.
