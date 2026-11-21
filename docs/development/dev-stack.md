# The dev stack

`./dev.sh run` starts `audiopid` in a container on your PC, with MPD in a
second container next to it. Hardware is simulated:

| What | Simulation | Override |
|---|---|---|
| Wi-Fi | Starts offline, opens the hotspot after 2 s; every password is `password` | `AUDIOPI_NETWORK=none` |
| Audio output | Boot file written to `data/dev/boot`; reboots only pretend (`AUDIOPI_SYSTEM=fake`) | – |
| Bluetooth (plugin) | A phone pairs 3 s after the pairing window opens, and plays; a speaker shows up during a scan | `AUDIOPI_BLUETOOTH=none` |
| SoundCloud (plugin) | A fake SoundCloud with a real 20 s AAC tone | `AUDIOPI_SOUNDCLOUD=real` for the real service |
| Bandcamp (plugin) | A fake Bandcamp whose tracks are 20 s of silent MP3; fan `fan1` has a collection and a wishlist | `AUDIOPI_BANDCAMP=real` for the real service |
| Jellyfin (plugin) | A fake server whose tracks are 20 s of silent MP3, signed in whatever the settings say | `AUDIOPI_JELLYFIN=real` for the server in the plugin's settings |
| AudioPi Anywhere (plugin) | A fake tailscaled, signed out; a sign-in completes by itself after 3 s | `AUDIOPI_ANYWHERE=real` for tailscaled's socket |
| Plugin install | Only logs: there's no root in the container | – |
| Music | `~/Music` mounted read-only as `/music` | `AUDIOPI_MUSIC=<dir>`, or empty for none |
| Audio switch | Without PipeWire it waits and switches nothing | – |

## A Jellyfin server

For trying the Jellyfin plugin against a real server, `./dev.sh jellyfin`
runs one on your PC in Docker (`jellyfin/jellyfin`, pinned), with
`~/Music` read-only as `/music` and the fake library of `./dev.sh testlib`
as `/testlib`:

```sh
./dev.sh jellyfin start    # http://localhost:8096; prints the addresses
./dev.sh jellyfin status | logs | stop
./dev.sh jellyfin reset    # deletes data/jellyfin: the first-run wizard again
```

On the first run, finish Jellyfin's wizard and add a Music library at
`/music`. Then start the dev stack with `AUDIOPI_JELLYFIN=real ./dev.sh run`
and set the plugin's server to `http://<this PC's IP>:8096`: that address
works from the dev stack's container, your browser and a Pi alike
(`host.docker.internal` only from the container, so covers wouldn't load).
Jellyfin's discovery doesn't get out of Docker Desktop's VM: type the
address.

## Hearing it

MPD runs in its own container. To hear it on your PC:

```sh
./dev.sh audio on      # MPD → this PC's speakers through PipeWire's TCP module on 127.0.0.1:4713
./dev.sh audio status
./dev.sh audio off
```

It lasts until you log out. The fallback is an MP3 stream at
<http://localhost:8600>. *Play on → This browser* in the UI works in the
dev stack too: MPD's `AudioPi browser` output (127.0.0.1:6601 inside the
container) is relayed as `/api/v1/player/stream`, and the PC-speakers
output is off meanwhile; the 8600 stream stays on.

## Why MPD shares audiopid's PID namespace

MPD only lets Unix-socket clients add files by absolute path when it can see
the client's process, which it can't across PID namespaces ("Access to local
files via TCP is not allowed"). So the MPD container shares `audiopid`'s
network and PID namespaces. On the device both run in the host namespace.

## Docker Desktop notes

- Containers run in a VM, so `--network host` doesn't reach the PC's
  localhost. `audiopid`'s port is published with `-p`, and helper containers
  (apctl, Chrome) join its network with `--network container:audiopi-dev`.
- Only `$HOME` is shared with Docker: keep bind mounts inside the project
  (for example `data/`), not `/tmp`.
- Docker Desktop's file sharing can keep serving the old
  content of a file that was *replaced* (by `sed -i`, or editors that write a
  new file and rename it) instead of written in place, so a build silently
  compiles old code. `scripts/cargo.sh` and `scripts/npm.sh` (and the
  website's `dev.sh`) run `scripts/docker-sync.py` first, which rewrites every
  file changed since its last run in place. Anything else that starts a
  container must do the same.

## Screenshots

`./dev.sh shots` takes headless Chrome screenshots of the main pages at phone
and desktop widths into `data/dev/shots/`, plus Now playing over its cover
background in the light and dark themes (`now-playing-*`; the app opens it for
a link with `?now-playing`). Headless Chrome has very few fonts,
so word spacing looks off in them. The app itself is fine.
