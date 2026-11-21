# Troubleshooting

## I can't find the device

- Try `http://audiopi.local`. mDNS can be flaky on some networks and PCs;
  use the address your router shows for the device instead.
- If it can't reach a network, the device opens its setup hotspot
  (`AudioPi-Setup-XXXX`) after 30 seconds. Join it and open any page.

## No sound

- **Settings → Audio → Output**: is the right output chosen, and is its status
  *Active*? *Not detected* after a restart means no such sound card: check the
  HAT is seated or the USB DAC is plugged in, and that the right HAT is
  chosen.
- A new output needs a restart: look for the **Restart now** banner.
- Is the volume up and not muted? With a receiver playing, the receiver's
  level is AudioPi's.
- Is another source holding the output? Only the source holding it is heard;
  playing something from AudioPi takes it back.

## The queue skips tracks

Items that can't play are skipped and marked unplayable: a deleted file, a
drive that's unplugged, a source that's offline or uninstalled. They're tried
again when their turn comes back.

## A drive's music is missing after a reboot

Big drives take a few seconds to be checked and mounted at boot. The library
keeps an unplugged drive's tracks; they play again once it's mounted.

## Spotify doesn't show up

- Does the plugin's card say *Ready*? *Needs sign-in* means no API key yet.
- After a restart, pick AudioPi again in the Spotify app's device list: a
  Connect session doesn't survive a restart.

## AirPlay disappeared from the menu

Phones forget a receiver that vanished and reappeared quickly. Wait a few
seconds and open the AirPlay menu again, or toggle the phone's Wi-Fi.

## Reading the logs

In the web app, install the [Logs](./logs.md) plugin. On a dev Pi, run
`./dev.sh pi-logs <user>@<host>`, or over SSH:

```sh
journalctl -u audiopid -b --no-pager
systemctl --user status audiopi-mpd pipewire wireplumber   # as the audio user
```

Plugins' output goes into `audiopid`'s log. Install scripts log into the
journal of their unit, `audiopi-plugin-install@<id>.service`.
