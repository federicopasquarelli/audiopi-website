# Tutorial: a catalogue plugin

This tutorial builds `myradio`, a plugin listing a few internet radio stations
that play through AudioPi's engine: manifest, program, browsing, queueing and playing.

## 1. The crate

`plugins/myradio/Cargo.toml`:

```toml
[package]
name = "audiopi-plugin-myradio"
description = "AudioPi plugin: a few internet radio stations."
workspace = "../../core"
version.workspace = true
edition.workspace = true
rust-version.workspace = true
license.workspace = true

[lib]
name = "myradio"

[[bin]]
name = "audiopi-plugin-myradio"
path = "src/main.rs"

[dependencies]
ap-plugin-sdk.workspace = true
ap-source.workspace = true
tokio.workspace = true

[lints]
workspace = true
```

The workspace already includes `../plugins/*`, and `dev.sh` builds every
plugin crate it finds, so there's nothing else to register.

## 2. The manifest

`plugins/myradio/plugin.toml`:

```toml
# My radio: a few internet stations, played by AudioPi's engine.
id = "myradio"
name = "My radio"
version = "0.1.0"
api = 1
kind = "catalogue"
capabilities = ["browse", "queue", "metadata"]
exec = "audiopi-plugin-myradio"

[strings.en]
description = "A few internet radio stations."

[strings.it]
description = "Alcune stazioni radio su internet."
```

## 3. The program

`plugins/myradio/src/main.rs`:

```rust
//! The My radio plugin's program: audiopid starts it.

use std::sync::Arc;

use myradio::Radio;

#[tokio::main(flavor = "current_thread")]
async fn main() {
    ap_plugin_sdk::run(|host| Arc::new(Radio::new(host))).await;
}
```

`plugins/myradio/src/lib.rs`:

```rust
//! A catalogue plugin: a list of radio stations, each a URI
//! `myradio:<station>` that resolves to its stream URL for AudioPi's engine.

use ap_plugin_sdk::{BoxFuture, Config, Host, Plugin};
use ap_source::{Item, Node, NodeKind, NodePage, Playable, SourceError, SourceResult, SourceStatus};

/// (id, name, stream URL)
const STATIONS: &[(&str, &str, &str)] = &[
    ("jazz", "Jazz", "https://example.com/jazz.mp3"),
    ("classical", "Classical", "https://example.com/classical.aac"),
];

pub struct Radio {
    host: Host,
}

impl Radio {
    pub fn new(host: Host) -> Self {
        Self { host }
    }
}

fn station(uri: &str) -> Option<&'static (&'static str, &'static str, &'static str)> {
    let id = uri.strip_prefix("myradio:")?;
    STATIONS.iter().find(|(s, _, _)| *s == id)
}

impl Plugin for Radio {
    fn configure(&self, _config: Config) -> BoxFuture<'_, ()> {
        self.host.status(SourceStatus::Ready);
        Box::pin(async {})
    }

    /// The root lists the stations; stations have no children.
    fn browse(&self, node: Option<String>, offset: u64, limit: u64) -> BoxFuture<'_, SourceResult<NodePage>> {
        Box::pin(async move {
            if node.is_some() {
                return Err(SourceError::NotFound);
            }
            let skip = usize::try_from(offset).unwrap_or(usize::MAX);
            let take = usize::try_from(limit).unwrap_or(usize::MAX);
            let items = STATIONS
                .iter()
                .skip(skip)
                .take(take)
                .map(|(id, name, _)| Node {
                    id: format!("myradio:{id}"),
                    kind: NodeKind::Station,
                    title: (*name).into(),
                    subtitle: None,
                    art: None,
                    duration_ms: None,
                    playable: true,
                    children: false,
                })
                .collect();
            Ok(NodePage { title: "My radio".into(), playable: false, items, total: STATIONS.len() as u64, offset })
        })
    }

    /// What the queue shows for each URI; unknown URIs give nothing.
    fn expand(&self, uris: Vec<String>) -> BoxFuture<'_, SourceResult<Vec<Item>>> {
        let items = uris
            .iter()
            .filter_map(|uri| station(uri))
            .map(|(id, name, _)| Item {
                uri: format!("myradio:{id}"),
                title: (*name).into(),
                artist: None,
                album: None,
                track_no: None,
                year: None,
                duration_ms: 0, // endless
                art: None,
                format: None,
                artist_uri: None, // its artist's node, if it has one: the artist's name links to it
                album_uri: None,  // its album's node, likewise
            })
            .collect();
        Box::pin(async move { Ok(items) })
    }

    /// Called right before the item plays: what the engine should open.
    fn resolve(&self, uri: String) -> BoxFuture<'_, SourceResult<Playable>> {
        let found = station(&uri).map(|(_, _, url)| Playable::Url((*url).into()));
        Box::pin(async move { found.ok_or(SourceError::NotFound) })
    }
}

#[cfg(test)]
mod tests;
```

## How the pieces are used

| Call | When | Returns |
|---|---|---|
| `browse(None, …)` | The app opens the source (`/library/sources/myradio`) | The root page |
| `browse(Some(uri), …)` | The user opens a node with `children: true` | That node's page, by `offset` + `limit` (50 by default) |
| `search(query, kind, …)` | The Search page, with the `search` capability | A page of nodes, like `browse`; with a `kind` from the manifest's `search_kinds`, only nodes of that kind |
| `expand(uris)` | `queue.replace` / `queue.add` with this source's URIs | The items, in play order (an album URI expands to its tracks) |
| `resolve(uri)` | Right before the item plays, every time | `Playable::Url` (an absolute path or `http(s)` URL; expiring URLs are fine), `Playable::Hls` (fragmented-MP4 HLS) or `Playable::Ranged` (a file fetched by byte ranges), both through the [stream proxy](../concepts/stream-proxy.md) |
| `started(uri)` | The item started playing | Nothing |

- The queue saves expanded items, so a restored queue shows without the
  plugin.
- If `resolve` fails, the item is marked `unplayable` and skipped.
- When items no longer exist, call `host.removed(uris)` and the player drops
  them from the queue.
- When items that couldn't play may play again (the service is back), call
  `host.available()`. Becoming `Ready` and the device coming online already
  count, so most plugins never need it.

## 4. Try it

```sh
./dev.sh run
```

Open **Plugins** in the menu and install "My radio" (in the dev stack this
only logs the install). Its card appears, and the source shows under
**Library → Sources**. Play a station. The plugin's stderr goes to
`audiopid`'s log (`./dev.sh logs`).

Next, write [tests](./testing.md), or read about [receivers](./receivers.md).
