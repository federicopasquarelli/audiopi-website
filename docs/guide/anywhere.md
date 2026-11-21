# AudioPi Anywhere

This plugin lets you reach your AudioPi from anywhere: on mobile data, at
work, on any Wi-Fi. It puts AudioPi on a private network of your own
devices, so you can open its web app from your phone or computer, control
what it plays, and listen to it there with **Play on → This browser**.
Only devices signed in to your own account can reach it; nothing else on
the internet can.

Underneath, it's [Tailscale](https://tailscale.com): AudioPi joins your
Tailscale network (a *tailnet*). The app itself never names it, but
Tailscale's own pages show up when you sign in.

## Setting it up

1. Open **Plugins** and install AudioPi Anywhere. It downloads Tailscale
   from Tailscale's own package repository, so the device needs the
   internet.
2. On its card, press **Sign in**, then **Open the sign-in page**. Sign in
   to your Tailscale account (or create one; it's free for personal use)
   and connect the device.
3. The card then shows the device's address, such as
   `http://pi5.tail1234.ts.net`: the device's network name (the one in
   `pi5.local`) in your tailnet. Its `100.x.y.z` address works too.
4. On your phone or computer, install the Tailscale app and sign in to
   the same account. Then open the address in a browser.

If your tailnet asks for new devices to be approved, the card says so and
links to the list of devices, where you approve it.

## HTTPS

Turn on **HTTPS** to open AudioPi at `https://pi5.tail1234.ts.net` with a
real certificate. Some browsers and apps need it (an Android WebView, for
one, refuses plain `http://` unless the app allows it).

First turn on **HTTPS Certificates** in your tailnet's DNS settings (the
card links there). The device's name is then listed in public certificate
logs, which anyone can read. If HTTPS still doesn't start after you turned
certificates on, turn the switch off and on again.

AudioPi only serves HTTPS on port 443 when nothing else on the device does:
if you set up `tailscale serve` there yourself, the card says HTTPS isn't
available and leaves yours alone.

## Turning it off, uninstalling

Turned off, the device leaves your tailnet but stays signed in: turning it
on again needs no new sign-in. Uninstalling signs it out, so it disappears
from your tailnet, and removes Tailscale.

If Tailscale was already on the device before you installed the plugin,
the plugin leaves it as it was: it doesn't change its settings, turning
the plugin off doesn't disconnect it, and uninstalling doesn't remove it.

## Things to know

- Tailscale uses about 30 MB of memory. That's fine on a Pi 4 or Pi 5, but
  a lot on a Pi Zero 2 W.
- **This browser** streams uncompressed audio, about 2.3 Mbit/s. That's
  more than many home connections can upload, so listening away from home
  may stutter.
- AudioPi has no password of its own yet: anyone on your tailnet can use
  it. Share your tailnet only with people you'd let use AudioPi.
