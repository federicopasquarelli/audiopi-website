# Wrapped programs and cover art

## Wrapping an external program

Most receivers wrap a program (Soloist, shairport-sync). Use
`ap_source::process` so every source runs programs the same way: no stdin,
killed when its handle is dropped, its output logged line by line, and
PipeWire reachable when `audiopid` runs under systemd.

```rust
let mut command = ap_source::process::command("shairport-sync");
command.arg("-c").arg(run_dir.join("shairport-sync.conf"));
let child = ap_source::process::spawn(command, "shairport-sync")?;
```

- Write generated config files to `host.run_dir()` (tmpfs) on each start.
- Put downloads and state that must survive reboots in `host.data_dir()`.
- Make the program's path configurable, so tests can point it at a fake
  script.
- If the program dies, report `Error` or `Starting` and restart it with
  backoff. `audiopid` only supervises the plugin's own process.
- Don't clear the program's environment: it must inherit `PIPEWIRE_PROPS`.

## Cover art

Two ways to set `art` on a `Node`, an `Item` or the playback's item:

- **Files the plugin writes:** save the image (JPEG, PNG or WebP, at most a
  few MB) as `<data_dir>/art/<key>`, then use
  `ap_source::art_url("<id>", "<key>")`, which is
  `/api/v1/sources/<id>/art/<key>`. The key is 1–64 letters, digits or `-`,
  and must name that image and no other, because clients cache it for good:
  use a content hash.
- **The service's own image host:** a URL the service gives (Spotify's
  `i.scdn.co`), loaded by the browser. This is the one exception to "no
  external requests from the web app". Don't use it for anything else.

The Now playing colours are taken from either kind by `audiopid`; the plugin
does nothing for them.
