# Pages of its own

A plugin that is an application of its own (the Soulseek client: search,
transfers, browsing users, chat) gets pages: routes under
`/apps/<id>/`, and an entry with its name in the app's menu (the sidebar
from `md`; on phones, in the Library page's list). They need the `pages`
permission, which the Plugins page shows before Install:

```toml
permissions = ["pages"]
icon = "download"            # the menu entry's icon: download, music, radio, globe, cloud, message, search, share, lyrics, flask

[[pages]]
path = ""                    # its main page, /apps/<id>, linked from the menu
component = "SearchPage"     # ui/SearchPage.vue

[[pages]]
path = "chat"                # /apps/<id>/chat/…
component = "ChatPage"
```

A page component gets `plugin` (its `PluginInfo`) and `path`, the URL's
segments after the page's own (`/apps/soulseek/chat/bob`: the chat page
with `["bob"]`; a first segment that isn't a page's goes to the main page).
It draws everything below the app's frame, `PageHeader` included. The
plugin's settings page gets an Open button.

Requests. The pages ask the plugin's program, not the core: the SDK's
`Plugin::request(name, params)` answers with any JSON, and its
`CallError` has a code the page gets as it is (`CallError::invalid`,
`::conflict`, `::not_found`, or `CallError::new("login.refused", …)`).

```rust
fn request(&self, name: String, params: Value) -> BoxFuture<'_, Result<Value, CallError>> {
    Box::pin(async move {
        match name.as_str() {
            "search.start" => self.start(params).await,
            other => Err(CallError::not_found(format!("no request `{other}`"))),
        }
    })
}
```

```ts
const { request } = usePlugins()
try {
  const search: unknown = await request('myradio', 'search', { query })
  // narrow `search` with a type guard before using it
}
catch (e) {
  if (e instanceof PluginRequestError && e.code === 'invalid') { /* … */ }
}
```

Events. `Host::emit(name, data)` sends news for the pages; it's
published on the plugin's topic, `plugin:<id>`, as `plugin.event`. A page
follows it with `usePluginEvents(id, (name, data) => …, restart)`: subscribed
while the component is mounted, `restart` called after a reconnect or a
resync, when events may have been missed. Nothing is kept: a page loads its
starting state with requests, then applies the events. While some client is
subscribed the plugin is told (`watch`, as for [live values](./settings-and-view.md#live-values)), so it can leave
out what only matters to an open page (progress ticks).

The data is the plugin's own, not part of the API's spec: keep TypeScript
types for it beside the components (`ui/lib/types.ts`) and check the shape
of what arrives (it's `unknown`) before using it.

Examples: `plugins/logs` (a page following a program it runs, only while it's open), `plugins/eq` (sliders, and a `changed` event for every open page) and `plugins/soulseek` (several pages, requests with error codes).
