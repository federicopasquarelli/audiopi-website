# License

AudioPi's own code is dual-licensed under MIT OR Apache-2.0, at your
option.

## What that covers

- `audiopid` and every `ap-*` crate, `apctl`, the built-in sources.
- The plugins in `plugins/` (their own code; the programs they run keep
  their own licenses).
- The web app and the API client.
- This website.

## The rules that keep it that way

- `audiopid` links no GPL or LGPL code: lofty (MIT/Apache) for tags,
  pure-Rust or BSD/MIT crates elsewhere. Every new dependency gets a license
  check.
- GPL programs run as separate processes: BlueZ, shairport-sync,
  Samba, ntfs-3g's `ntfsfix`, and ffmpeg when you install it. They're installed from Debian's and
  Raspberry Pi's archives, which provide their sources; AudioPi doesn't
  redistribute them.
- Spotify Soloist is Spotify's proprietary software, downloaded on the
  device under Spotify's terms, never redistributed by AudioPi.

Spotify, AirPlay, Bluetooth, SoundCloud, Bandcamp and Raspberry Pi are trademarks of
their respective owners. AudioPi isn't affiliated with or endorsed by them.
