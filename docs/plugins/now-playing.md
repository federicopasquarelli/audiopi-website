# Following the player

A plugin that shows or reports what plays (a display, a scrobbler) is a
`service` with the `now_playing` capability. It has no music of its own, so
it's not listed under Library → Sources:

```toml
kind = "service"
capabilities = ["now_playing"]
```

audiopid calls `Plugin::now_playing` whenever what the player plays changes:
another track, play, pause, a seek, another source taking the output. It
also calls it once when the plugin becomes `Ready`, so report `Ready` only
once you can use what you got (`plugins/oled` reports `Unavailable` while its
display can't be reached, and gets what's playing as soon as it's found):

```rust
impl Plugin for MyDisplay {
    fn now_playing(&self, playing: NowPlaying) {
        // Quick: nothing waits for it. Hand it to the plugin's own task.
        let _ = self.tx.send(playing);
    }
}
```

`NowPlaying` has the `status` (`Playing`, `Paused`, `Stopped`), the
`source` holding the output and its `source_icon` (one of the app's icon
names, as its manifest gives it), the `item` (title, artist, album, track number,
year, length, cover), the position (`position_ms` at `position_ts`) and the
shared `volume` (0–100) with `mute`, `shuffle` and
`repeat`, and `next`, the item that plays after this one when it's known (the
queue's next; none while a receiver like Spotify plays), so changing any of
them is a call too. No
calls come while a track simply plays on, so add the time since
`position_ts` yourself while it's playing.

Example: `plugins/oled`, a display that follows the player whatever the source.
