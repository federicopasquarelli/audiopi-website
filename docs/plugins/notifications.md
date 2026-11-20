# Notifications

A plugin can tell the user something happened (a download finished, a
device connected) in the app's bell, beside the system's own notifications,
and as a pop-up in every app that's open. Each notification is of a
**kind** the manifest declares, and every kind is a switch in
**Settings → Notifications**, under the plugin's name: the user turns kinds
off there, and AudioPi drops those for you. The plugin never checks a
setting of its own; it posts everything and lets the core decide.

## Declare the kinds

They need the `notifications` permission (listed on the Plugins page before
Install), and the permission needs at least one kind:

```toml
permissions = ["notifications"]

[[notifications]]
kind = "download_completed"     # its switch: `myplugin.download_completed`

[[notifications]]
kind = "search_finished"
default = false                 # off until the user turns it on

[strings.en]
notifications.download_completed.label = "Download finished"
notifications.download_completed.help = "A file you downloaded has arrived."
notifications.search_finished.label = "Search finished"
note.download_completed.title = "Download finished"
note.download_completed.body = "{file} from {user}"
note.search_finished.title = "Search finished: {query}"
note.search_finished.body = "{files} files"
```

- `kind`: lowercase letters, digits and `_`, each once. A switch covers one
  thing the user cares about, not one text: several notifications (keys)
  can share a kind.
- `default`: on (`true`, the default) or off until the user turns it on.
  Leave off what most users won't want (a search finishing).
- Each kind's switch is labelled by `notifications.<kind>.label`, with
  `.help` under it, in **every** language the plugin has strings in (a test
  checks the shipped plugins).

## Post one

```rust
use ap_plugin_sdk::{NewNotification, NotificationLevel};

host.notify(
    NewNotification::new("download_completed", NotificationLevel::Success)
        .kind("download_completed")   // left out, the key is the kind
        .with("file", "01 Intro.flac")
        .with("user", "amy")
        .link("/apps/myplugin/transfers"),
);
```

A notification holds no text: its **key** names the text,
`note.<key>.title` and `note.<key>.body` in the manifest's strings, and its
values fill the text's `{placeholders}`, so each viewer reads it in their
own language. Several keys can share a kind: Bluetooth posts
`device_connected` while receiving and `speaker_connected` while sending,
both of kind `device_connected`.

| Field | |
|---|---|
| `key` | The text. Lowercase letters, digits and `_` |
| `kind` | One of the manifest's kinds; empty: the same as `key` |
| `params` | The placeholders' values, as strings (`.with` turns numbers into text): at most 16, 1000 characters each. Plural forms aren't possible: use a key per form (`track_skipped`, `tracks_skipped`) |
| `level` | `info`, `success`, `warning` or `error`: its icon and colour |
| `link` | Where tapping it leads: a path of the app, such as `/apps/<id>/…` (its pages) or `/settings/plugins/<id>` (its settings page) |

What the core does with it:

- **Refused**, with a warning in audiopid's log, without the permission,
  when its kind isn't in the manifest, or when it breaks a rule above.
- **Dropped** when the user turned its kind off.
- Otherwise **kept** (the newest 200, every poster together) and sent to
  every client.

When the plugin is uninstalled, its notifications and kinds go with it (the
user's choices for its kinds stay, for a reinstall).

## Good practice

- Post when something **ends** or **changes**, not progress, and not one
  per file of a batch: one for the folder.
- Don't post what the user just did and can see (they pressed Disconnect).
- Something that can repeat (a supply that keeps dipping) needs a pause
  between notifications of the same kind: system-info waits an hour.
- Compare states rather than reacting to events when you can, and say
  nothing for the state at start: Bluetooth compares each state with the one
  before, and is silent while it's turned on or off.
- Add a test that every kind the program posts is in the manifest: a
  notification of an undeclared kind is refused at run time, not at build
  time.
