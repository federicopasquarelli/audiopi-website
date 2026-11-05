# Testing a plugin

Test the plugin as a library, with `ap_plugin_sdk::test_host()` in place of
`audiopid`:

```rust
use ap_plugin_sdk::{Config, Event, Plugin, test_host};
use ap_source::SourceStatus;

use super::*;

#[tokio::test]
async fn ready_once_configured() {
    let (host, mut events) = test_host();
    let radio = Radio::new(host);
    radio.configure(Config::default()).await;
    assert_eq!(events.next().await, Some(Event::Status(SourceStatus::Ready)));
}

#[tokio::test]
async fn stations_resolve_to_their_stream() {
    let (host, _events) = test_host();
    let radio = Radio::new(host);
    let playable = radio.resolve("myradio:jazz".into()).await;
    assert!(matches!(playable, Ok(Playable::Url(url)) if url.ends_with("jazz.mp3")));
}
```

- **Wrapped programs:** replace them with a fake (a shell script, or a small
  server in the test) that behaves like the real one. Spotify is tested
  against a fake Soloist, AirPlay against a fake shairport-sync sending
  metadata over UDP.
- **Web services:** SoundCloud has `fake::FakeSoundCloud`, a small axum server
  with a real 20-second AAC tone, which the dev stack runs too
  (`AUDIOPI_SOUNDCLOUD=fake`).
- **System services:** Bluetooth has a `FakeBackend` behind its `Backend`
  trait; `./dev.sh run` sets `AUDIOPI_BLUETOOTH=fake` (a phone pairs 3 s
  after the window opens, and plays).
- **Over the real socket:** `ap-plugins`' own tests run the `ap-plugin-echo`
  program through the full host. Use them as a model when changing the
  protocol.
- **Folders:** use `tempfile` for the data and run folders.

Run `./dev.sh check` (fmt, clippy, tests, lint, typecheck, build) before
calling it done.
