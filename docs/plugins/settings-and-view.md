# Settings, actions and the view

A plugin's settings card is generated from its manifest. You write no UI
code, and the texts come from `[strings.<lang>]`.

## Settings

```toml
[[settings]]
key = "quality"
type = "choice"              # switch | text | secret | choice | folders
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

A `folders` setting is a list of folders on the device, picked with the
same folder picker as the music library's (`default = ["/data/INTERNAL"]`):
absolute paths, without `.` or `..`, each once. It says nothing about what's
in them; the plugin decides which it takes.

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
  never prints them. Never log a secret.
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

Besides settings and status, the card shows a notice and a list that
the plugin sends whenever they change:

```rust
use ap_plugin_sdk::{Text, View, ViewItem};

self.host.view(View {
    notice: Some(Text::new("ready_help").with("name", device_name)),
    items: vec![ViewItem {
        id: "phone-1".into(),
        title: "Ana's phone".into(),               // shown as it is
        subtitle: Some(Text::new("last_seen")),
        icon: Some("phone".into()),                // phone, computer, speaker, remote
        actions: vec!["forget".into()],            // in the row's ⋮ menu
        button: None,                              // or one of them as a button on the row
    }],
    actions: None,
    ..View::default()
});
```

```toml
[strings.en]
ready_help = "Pick “{name}” in the app's device list."
last_seen = "Seen today"
```

Two more parts, for sign-ins and the like:

- `links`: pages shown as buttons that open in a new tab, such as a
  service's sign-in page: `ViewLink { label: Text::new("open_sign_in"), url }`.
- `input`: a text field with a button, for a code the service shows after
  signing in: `ViewInput { action: "sign_in".into(), label, help }`. What's
  typed arrives as the `action` call `sign_in` with `params.value`. The action
  must be one of the manifest's `actions`; leave it out of the view's
  `actions` so it doesn't also show as a button.

`actions` picks which of the card's buttons show now, for buttons that only
make sense at times (Bluetooth shows `search` or `stop_search`). `None` shows
every one.

For more than one list, or buttons that belong under a list, send `lists`:
titled lists shown after the rest of the view, in order, each with a text
for when it's empty and its own buttons under it. Send `actions: Some(vec![])`
then, so no buttons show above them. Bluetooth's card is Paired devices with
Search devices under it, then Available while it searches, each found device
with a Pair button on its row:

```rust
use ap_plugin_sdk::{Text, View, ViewItem, ViewList};

self.host.view(View {
    actions: Some(vec![]),
    lists: vec![
        ViewList {
            title: Some(Text::new("paired_devices")),
            items: paired,                         // Vec<ViewItem>
            empty: Some(Text::new("no_devices")),
            actions: vec!["search".into()],        // buttons under the list
        },
        ViewList {
            title: Some(Text::new("available")),
            items: found,                          // each with button: Some("pair".into())
            empty: Some(Text::new("nothing_found")),
            actions: vec![],
        },
    ],
    ..View::default()
});
```

`Text` is a key from the manifest's `strings` plus values for its
`{placeholders}`. The web app merges each plugin's strings into vue-i18n under
`plugin.<id>`. Give every key in every language the app has (`en`,
`da`, `de`, `es`, `fr`, `it`, `pt`, `sv`).

## Live values

The view goes out with the whole plugin list to every client whenever it
changes, so it's for things that change now and then. For values that change
all the time (a temperature, a speed), declare `live = true` and send them
as `Live`, and only while someone has the plugin's page open:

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

## Components in the app

When the generic card and live values aren't enough, a plugin can put its
own Vue components in places the app sets aside for them, called slots. Each
one is a `.vue` file in the plugin's `ui/` folder, named in the manifest:

```toml
[[ui]]
slot = "home.after_player"   # where it goes
component = "HomeStrip"      # ui/HomeStrip.vue
order = 0                    # lower first, among the slot's components
```

| Slot | Where |
|---|---|
| `home.after_player` | Home, under the player |
| `home.player_side` | Inside Home's player: under the controls, from `lg` a column on its right ✱ |
| `now_playing.main` | Now playing, in the cover's place ✱ |
| `now_playing.actions` | Now playing's bottom row of buttons |
| `plugin.page` | The plugin's own page, under its card |
| `tags.album` | The album tag editor's panel: a button per plugin at its bottom shows that plugin's component in place of the form ✱ † |
| `library.artist` | An artist's page in the library, under its Play buttons ‡ |

✱ These change their place's layout, so a component there says when it
shows something: it emits `active` (`defineEmits<{ active: [boolean] }>()`,
true or false, and again whenever it changes), and the place makes room only
while one is active.

† This place gives its components a second prop, `context`, `{ album_id }`
(the album being edited), and listens to their `changed` event: a component
that wrote the album's tags emits it with the `TagEditResult`, and the tag
editor closes as after its own save (the MusicBrainz plugin). Its components
also get `picked`, true while theirs is the one shown: start loading then,
not when mounted (they're mounted, hidden, as soon as the editor opens, to
say with `active` that they have a button). The component fills the panel:
make its root a flex column (`flex min-h-0 flex-1 flex-col`) with its own
scrolling body and buttons; the panel has the way back to the form.

‡ Its components get `context`, `{ artist }`: the album artist's name, as
on its albums (the TheAudioDB plugin's biography).

- The files are compiled into the web app, so no plugin code is loaded at
  run time. Each is its own lazy chunk, loaded only while the
  plugin is installed and turned on and its slot is on screen.
- Each component gets the prop `plugin` (`PluginInfo`: its status, its
  settings' values, its view), plus `context` where its place gives one (†), and is written like the app's own: TypeScript
  without `any`, shadcn-vue components from `@/components/ui`, the app's
  composables (`usePluginLive`, `usePlayer`…), texts through vue-i18n from
  the manifest's strings (`t('plugin.<id>.<key>')`, or
  `usePluginText('<id>')`: `s(key, params)`, `n(key, count)` for plurals,
  `has(key)`, and `error(e)`, which says a `PluginRequestError` with the
  plugin's `error.<code>` text when it has one, dots in the code as `_`).
- `npm run typecheck`, `lint` and `build` cover `plugins/*/ui` too; a test
  checks that the manifest's components and the `ui/*.vue` files match.
- Only `ui/*.vue` are slot components; put what they share in a subfolder
  (`ui/lib/`) and import it relatively.
- Examples: `plugins/system-info/ui/HomeStrip.vue` (its live values on Home,
  hidden by its `home` setting) and `plugins/lrclib/ui/` (the lyrics in Now
  playing and on Home, with `active`).

### A component, in full

`plugins/myradio/ui/OpenButton.vue`, a button in Now playing's bottom row
that opens the plugin's page:

```vue
<script setup lang="ts">
import { Radio } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'

import { Button } from '@/components/ui/button'
import type { Plugin } from '@/composables/usePlugins'

const props = defineProps<{ plugin: Plugin }>()
const { t } = useI18n()
</script>

<template>
  <Button as-child variant="ghost" size="icon-lg" :aria-label="t('plugin.myradio.open')">
    <RouterLink :to="`/settings/plugins/${props.plugin.id}`"><Radio /></RouterLink>
  </Button>
</template>
```

```toml
[[ui]]
slot = "now_playing.actions"
component = "OpenButton"

[strings.en]
open = "My radio"
```

- `props.plugin.values` holds its settings (a `switch` to hide it, as
  system-info's `home`), `props.plugin.status` and `props.plugin.view` the
  rest of what its card shows.
- In a ✱ slot, say whether it shows something, once at the start and on
  every change:

  ```ts
  const emit = defineEmits<{ active: [shown: boolean] }>()
  watch(shown, value => emit('active', value), { immediate: true })
  ```

- Several components of one plugin share state through a module in `ui/lib/`
  (lrclib's `useLyrics`: one subscription, whichever components are on
  screen).

### What a component can import

`plugins/` has no `node_modules` of its own: a component imports the app's
packages, resolved to the app's copy so there's one of each.

| Import | What |
|---|---|
| `vue`, `vue-i18n`, `vue-router`, `@vueuse/core` | As in the app |
| `@lucide/vue` | Icons |
| `@audiopi/api` | `api` (REST), `Schema<'…'>` types |
| `@/components/ui/…` | shadcn-vue components, with their default look |
| `@/composables/…`, `@/lib/…`, `@/components/app/…` | The app's own: `usePluginLive`, `usePluginEvents`, `usePlugins` (`request`), `usePlayer`, `lib/format`… |
| `vue-sonner` | `toast`, as the app uses it |
| `./lib/…` | The plugin's own helpers |

Anything else fails the typecheck and the build. To make another package
importable, add it to the web app (`ui/apps/web/package.json`), then to
`resolve.dedupe` in `vite.config.ts` and `paths` in `tsconfig.app.json`.
The app's own modules aren't a stable API: they're compiled together with
the plugins, so a change that breaks a plugin's component fails the
typecheck in the same pull request, which fixes both.

### Adding a slot

Slots are added when a plugin needs a place that none of them gives. The core
owns them, so a new one is a change to the app, not the plugin:

1. A variant of `UiSlot` (`core/crates/ap-plugins/src/manifest.rs`), named
   `<page>.<place>` with `#[serde(rename = "…")]`, its doc comment saying
   where it is and whether it's ✱.
2. `scripts/cargo.sh test` writes it into `docs/api/openapi.json`, and
   `npm run generate` (part of the build) into `schema.d.ts`, so
   `PluginSlot`'s `name` accepts it.
3. `<PluginSlot name="<page>.<place>" />` where it goes in the app. A ✱ slot
   binds `v-model:active` to a ref and makes room only while it's true; keep
   the `PluginSlot` mounted (inside a `v-show`, not a `v-if`), or its
   components can't say they have something to show (`NowPlaying.vue`,
   `HomePlayer.vue`). A slot on a plugin's own pages passes `:only` with its id.
4. The slot tables: here, in the manifest reference, in DESIGN.md §16 and in
   CLAUDE.md.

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
