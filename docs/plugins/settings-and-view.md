# Settings, actions and the view

A plugin's settings card is **generated from its manifest**. You write no UI
code; the texts come from `[strings.<lang>]`.

## Settings

```toml
[[settings]]
key = "quality"
type = "choice"              # switch | text | secret | choice
choices = ["low", "high"]
default = "high"

[[settings]]
key = "api_key"
type = "secret"              # stored in secrets.toml, never returned by the API

[strings.en]
settings.quality.label = "Quality"
settings.quality.help = "High uses more data."
choices.quality.low = "Low"
choices.quality.high = "High"
settings.api_key.label = "API key"
```

The plugin gets them in `configure`:

```rust
fn configure(&self, config: Config) -> BoxFuture<'_, ()> {
    let quality = config.settings.get("quality").and_then(|v| v.as_str()).unwrap_or("high");
    match config.secrets.get("api_key") {
        Some(key) => { /* sign in… */ }
        None => self.host.status(SourceStatus::NeedsAuth),
    }
    // config.device_name: what a receiver should announce itself as
    Box::pin(async {})
}
```

- `config.settings` has every non-secret setting, with defaults filled in.
- `config.secrets` has only the secrets that are set. `Config`'s `Debug`
  never prints them. **Never log a secret.**
- `configure` is called again on every change. Apply the change in place
  where you can, or restart the wrapped program.

## Actions (buttons)

```toml
actions = ["refresh"]            # buttons on the card
item_actions = ["forget"]        # buttons on the view's list items

[strings.en]
actions.refresh = "Refresh"
actions.forget = "Forget"
```

A press becomes `action(name, params)`. For an item's button, `params.item`
is that item's `id`. The returned JSON is the API's answer
(`POST /api/v1/plugins/{id}/actions/{action}`).

## The view

Besides settings and status, the card shows a **notice** and a **list** that
the plugin sends whenever they change:

```rust
use ap_plugin_sdk::{Text, View, ViewItem};

self.host.view(View {
    notice: Some(Text::new("ready_help").with("name", device_name)),
    items: vec![ViewItem {
        id: "phone-1".into(),
        title: "Ana's phone".into(),               // shown as it is
        subtitle: Some(Text::new("last_seen")),
        icon: Some("phone".into()),                // phone, computer, speaker…
        actions: vec!["forget".into()],
    }],
    actions: None,
});
```

```toml
[strings.en]
ready_help = "Pick “{name}” in the app's device list."
last_seen = "Seen today"
```

Two more parts, for sign-ins and the like:

- **`links`**: pages shown as buttons that open in a new tab, such as a
  service's sign-in page: `ViewLink { label: Text::new("open_sign_in"), url }`.
- **`input`**: a text field with a button, for a code the service shows after
  signing in: `ViewInput { action: "sign_in".into(), label, help }`. What's
  typed arrives as the `action` call `sign_in` with `params.value`. The action
  must be one of the manifest's `actions`; leave it out of the view's
  `actions` so it doesn't also show as a button.

`actions` picks which of the card's buttons show now, for buttons that only
make sense at times (Bluetooth shows `pair` or `stop_pairing`). `None` shows
every one.

`Text` is a key from the manifest's `strings` plus values for its
`{placeholders}`. The web app merges each plugin's strings into vue-i18n under
`plugin.<id>`. **Give every key in every language the app has** (`en`,
`it`).

## Live values

The view goes out with the whole plugin list to every client whenever it
changes, so it's for things that change now and then. For values that change
all the time (a temperature, a speed), declare `live = true` and send them
as `Live`, **only while someone has the plugin's page open**:

```rust
use ap_plugin_sdk::{FactValue, Live, Text, ViewFact, ViewSection};

fn watch(&self, watching: bool) {
    // true: start measuring every few seconds, sending what changed.
    // false: stop.
}

// While watched:
self.host.live(Live {
    sections: vec![ViewSection {
        title: Text::new("section.health"),
        facts: vec![ViewFact {
            label: Text::new("fact.temperature"),
            value: FactValue::Celsius { celsius: 48.3 },
            warning: false,
        }],
    }],
});
```

The page subscribes to the plugin's topic (`plugin:<id>`) while it's open;
`audiopid` counts the subscribers and calls `watch(true)` for the first one
and `watch(false)` once the last one has gone. Values are typed so the app
writes them in the viewer's language: `text`, `message` (a `Text`), `bytes`,
`usage` (`used` of `total` bytes, with a bar), `percent` (with a bar),
`celsius`, `hertz`, `rate` (bytes/s) and `duration` (ms). `warning: true`
shows a value as a warning. Each section is a card below the plugin's own.
`plugins/system-info` is the example.

## Status

`host.status(...)` drives the card's status line and `GET /sources`:

| Status | Use for |
|---|---|
| `Disabled` | Turned off by one of its own settings (Bluetooth's `enabled` switch); the card shows "Turned off" |
| `Starting` | Preparing: downloading, starting the wrapped program |
| `Ready` | Working |
| `NeedsAuth` | A required secret or sign-in is missing |
| `Unavailable { reason }` | Can't work right now (hardware, network); expected to recover |
| `Error { message }` | Something broke |
