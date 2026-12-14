# Reference: plugin.toml

Unknown keys are rejected.

| Key | Required | Meaning |
|---|---|---|
| `id` | ✓ | The folder name; source id and URI prefix. `[a-z][a-z0-9-]*` |
| `name` | ✓ | Display name |
| `version` | ✓ | The plugin's version |
| `api` | ✓ | Source Plugin Protocol version: `1` |
| `kind` | ✓ | `catalogue` \| `receiver` \| `live` \| `service` |
| `capabilities` | | Any of `browse`, `search`, `queue`, `transport`, `seek`, `metadata`, `volume`, `auto_start`, `record`, `resume`, `lyrics`, `now_playing` ([meanings](../concepts/sources.md#capabilities)) |
| `search_kinds` | | The kinds of node its search finds one at a time, any of `artist`, `album`, `track`, `playlist`, `station`, `folder`, `input` (needs `search`). Its results go in the Search page's sections of those kinds (Artists, Albums…), each with its icon; left out, it's searched only as a whole, its results under its name in All |
| `exec` | ✓ | Program name in the plugin's `bin/`. `[a-z][a-z0-9-]*` |
| `arch` | | The CPUs it runs on, any of `arm64`, `armv7`, `armv6` (Pi Zero / Zero W, 32-bit), `x86_64` (the dev stack); left out: every one. For a plugin whose program needs something with no build for some CPUs (Spotify's Soloist has none for ARMv6). Elsewhere the Plugins page says it isn't available, `install` answers `unsupported`, and an installed one isn't started |
| `os` | | The operating systems it runs on, any of `linux`, `macos` (AudioPi on a Mac); left out: every one. For a plugin whose program needs something with no build for some systems (Soloist has none for macOS). Elsewhere it's treated like an `arch` it doesn't list, and a desktop package leaves it out |
| `actions` | | Card button names. `[a-z][a-z0-9_]*` |
| `item_actions` | | View-item button names |
| `streams` | | Its audio that its programs don't make, as PipeWire properties a stream must all have, e.g. `[{ "device.api" = "bluez5" }]` ([Writing a receiver](./receivers.md)) |
| `live` | | `true`: its page shows live values, measured while someone has it open ([Live values](./settings-and-view.md#live-values)) |
| `apply` | | `true`: it has an `apply.sh`, run as root with its settings whenever they change ([apply.sh](./packaging.md#apply-sh)) |
| `desktop` | | `true`: it also runs on a [desktop computer](../development/desktop-app.md), where none of its scripts run (`install.sh`, `uninstall.sh`, `apply.sh`): it needs nothing they would set up, or says itself what's missing. A desktop lists only these. With `apply`, the program manages without `apply.sh` there (it's told by `AUDIOPI_PLUGIN_DESKTOP`) |
| `permissions` | | What it may do beyond answering the core: `pages` (pages of its own), `notifications` (in the app's bell), `player` (AudioPi's player plays its audio; receivers only), `library.read` and `library.write` (it reads the library, or moves its files or sets its artists' pictures, through audiopid's API on the loopback, `Host::api_url`), `player.control` (it controls the player, e.g. the volume, the same way): these three not enforced yet. Listed on the Plugins page before Install |
| `disclaimer` | | `true`: the user must accept its disclaimer before it's installed (a dialog on Install; `plugins.install` refuses it without `accept_disclaimer`). It's also shown at the bottom of its page. Needs the `disclaimer.title` and `disclaimer.body` strings |
| `[[notifications]]` | | The kinds of notification it posts, each a switch in Settings → Notifications: `kind` (`[a-z][a-z0-9_]*`, unique), `default` (`true` unless given). Needs `notifications`, which needs at least one ([Notifications](./notifications.md)) |
| `icon` | | Its icon: its row on the Plugins page and in Library → Sources, its pages' menu entry ([Pages of its own](./pages.md)) and its button in Now playing for `now_playing.main`. One of the app's names (`airplay`, `bluetooth`, `cast`, `cloud`, `cpu`, `disc`, `display`, `download`, `equalizer`, `flask`, `globe`, `folders`, `library`, `light`, `logs`, `lyrics`, `message`, `music`, `network`, `radio`, `search`, `share`, `volume`; in `ui/apps/web/src/lib/pluginApps.ts`); another name, or none, shows the plugins' icon |
| `[[pages]]` | | Pages of its own at `/apps/<id>/<path>`: `path` (`""` for the main one, required; else `[a-z][a-z0-9-]*`, each once), `component` (`ui/<component>.vue`). Needs `pages` ([Pages of its own](./pages.md)) |
| `[[ui]]` | | Its own components in the app: `slot` (`home.after_player` \| `home.player_side` \| `now_playing.main` \| `now_playing.actions` \| `plugin.page` \| `tags.album` \| `library.artist`), `component` (`ui/<component>.vue`, PascalCase), `order` (default 0) ([Components in the app](./settings-and-view.md#components-in-the-app)) |
| `[[settings]]` | | `key` (`[a-z][a-z0-9_]*`, unique), `type` (`switch` \| `text` \| `secret` \| `choice` \| `folder`: one path \| `folders`: paths, both picked with the device's folder picker), `default` (not for `secret`), `choices` (required for `choice`), `group` (`[a-z][a-z0-9_]*`: shown in that group's card), `when` (a `switch` setting listed before it: shown only while it's on), `desktop` (`false`: only on a device; a [desktop computer](../development/desktop-app.md) doesn't list it. A setting under such a switch needs it too) |
| `[strings.<lang>]` | | Texts per language, below |

Text values are at most 1024 characters with no control characters. A
`folders` value is a list of up to 64 absolute paths, without `.` or `..`,
each once.

## String keys

| Key | Used for |
|---|---|
| `description` | The plugin's line on the Plugins page and its card |
| `settings.<key>.label`, `settings.<key>.help` | A setting's label and help |
| `choices.<key>.<value>` | A choice's labels (otherwise the raw value) |
| `groups.<group>.title`, `groups.<group>.help` | A group of settings' card: its title (required) and help |
| `actions.<name>` | A button's label (card and item buttons) |
| `notifications.<kind>.label`, `.help` | A notification kind's switch in Settings → Notifications (required for each kind, in every language) |
| `disclaimer.title`, `disclaimer.body` | Its disclaimer (manifest `disclaimer`): the title, and the text, paragraphs apart by a blank line (`\n\n`). Required in `en`; give them in every language |
| `note.<key>.title`, `note.<key>.body` | A notification's text, with its `{placeholders}` |
| anything else | Keys the plugin's `View` and `Live` use (`ready_help`…), with `{placeholders}` |

## A real one: Bluetooth

```toml
id = "bluetooth"
name = "Bluetooth"
version = "0.1.0"
api = 1
kind = "receiver"
capabilities = ["transport", "volume", "metadata"]
exec = "audiopi-plugin-bluetooth"
# Under Paired devices, whichever applies.
actions = ["search", "stop_search"]
# A found device's Pair; a paired one's Connect, Disconnect, Forget.
item_actions = ["pair", "connect", "disconnect", "forget"]
# A phone's audio is made by PipeWire's Bluetooth plugin, not by this
# plugin's program: it's claimed for the audio switch by its properties.
streams = [{ "device.api" = "bluez5" }]

[[settings]]
key = "audio"
type = "switch"
default = true
group = "audio"            # a card of its own: groups.audio.title

[[settings]]
key = "mode"
type = "choice"
choices = ["receive", "send"]
default = "receive"
group = "audio"
when = "audio"             # shown while the `audio` switch is on

[strings.en]
description = "Play from a phone, tablet or computer over Bluetooth…"
groups.audio.title = "Bluetooth audio"
settings.audio.label = "Bluetooth audio"
settings.mode.label = "Mode"
choices.mode.receive = "Receive: play from a phone to AudioPi"
choices.mode.send = "Send: play from AudioPi to a speaker or headphones"
actions.search = "Search devices"
searching_visible = "Searching for 2 minutes. Phones and computers: … pick “{name}”. …"
# …

[strings.it]
# every key again, in Italian; the same for da, de, es, fr, pt, sv
# (a text left out falls back to English)
```
