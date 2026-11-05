# This website

The documentation website is a VuePress 2 site in `website/`, with the
default theme. Like every other tool, it runs in Docker:

```sh
./dev.sh docs                  # dev server in the background: http://localhost:8080
./dev.sh docs logs | stop      # follow its log, stop it
./dev.sh docs build            # static site in website/docs/.vuepress/dist
```

The first `./dev.sh docs` installs the site's packages. `AUDIOPI_DOCS_PORT`
picks another port. Underneath it's `scripts/docs.sh`, which you can also run
directly (in the foreground):

```sh
scripts/docs.sh install        # once, and after package.json changes
scripts/docs.sh run dev        # http://localhost:8080, rebuilds on save
scripts/docs.sh run build      # static site in website/docs/.vuepress/dist
```

`DOCS_PORT=<port>` picks another port for `run dev`.

It runs in its own small image, `audiopi-dev-docs` (`docker/dev/docs.Dockerfile`:
the pinned Node image plus `git`), built by `scripts/docs.sh` the first time.
`git` is there for VuePress's git plugin, which shows each page's "Last
updated" date and contributors from its history. Contributors' e-mail
addresses are stripped, and the plugin's changelog (every commit with its
author's e-mail) is off, so no address reaches the published site. A page
that isn't committed yet shows neither.

## Layout

```
website/
├─ package.json
└─ docs/
   ├─ README.md                 the home page (one component: Landing.vue)
   ├─ guide/  concepts/  api/  plugins/  development/  project/
   └─ .vuepress/
      ├─ config.ts              navbar, sidebar, plugins
      ├─ client.ts              registers the components
      ├─ openapi.ts             reads docs/api/openapi.json at build time
      ├─ components/            Landing, ArchitectureDiagram, ApiOperations, ApiSchemas, WsCommands
      ├─ styles/index.scss      the accent colour and the home page's width
      └─ public/                logo and favicon
```

## Generated pages

`openapi.ts` is a small VuePress plugin: when the site is prepared, it reads
`docs/api/openapi.json` (the spec `cargo test` writes from the Rust handlers)
and writes a compact data file into VuePress's temp folder. The
`ApiOperations`, `ApiSchemas` and `WsCommands` components render it, so the
[reference](../api/reference.md), [schemas](../api/schemas.md),
[commands](../api/commands.md) and each REST page's endpoint list can't drift
from the code. Restart `run dev` after regenerating the spec.

## Writing pages

- One topic per page; the sidebar is in `config.ts`.
- Mark what isn't built yet: `<Badge text="planned" type="warning" />`, or a
  `::: warning` block.
- Keep `<placeholders>` inside backticks: bare angle brackets are read as
  HTML tags.
- When a page explains something the code does, the source of truth is the
  code and `docs/` in the repository; update both in the same change.
