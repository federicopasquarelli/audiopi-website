# This website

The documentation website is a VuePress 2 site with the default theme, in
its own repository, `federicopasquarelli/audiopi-website`, next to the
AudioPi checkout. Like every other tool, it runs in Docker, through that
repository's `dev.sh`:

```sh
./dev.sh                       # dev server in the background: http://localhost:8080
./dev.sh logs | stop           # follow its log, stop it
./dev.sh run                   # the dev server in the foreground (to see why it stopped)
./dev.sh build                 # static site in docs/.vuepress/dist
./dev.sh install               # once, and after package.json changes
```

The first `./dev.sh` installs the site's packages. `DOCS_PORT=<port>` picks
another port.

The API pages need AudioPi's spec: `dev.sh` mounts the audiopi checkout's
`docs/api/` read-only into the container. It expects the checkout at
`../audiopi`; `AUDIOPI_REPO=<path>` points it elsewhere.

It runs in its own small image, `audiopi-dev-docs` (`docker/docs.Dockerfile`:
the pinned Node image plus `git`), built by `dev.sh` the first time.
`git` is there for VuePress's git plugin, which shows each page's "Last
updated" date and contributors from its history. Contributors' e-mail
addresses are stripped, and the plugin's changelog (every commit with its
author's e-mail) is off, so no address reaches the published site. A page
that isn't committed yet shows neither.

## Layout

```
audiopi-website/
├─ dev.sh                       the Docker wrapper
├─ docker/docs.Dockerfile
├─ scripts/docker-sync.py       refreshes files Docker Desktop serves stale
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
the AudioPi repository's `docs/api/openapi.json` (the spec `cargo test` writes from the Rust handlers)
and writes a compact data file into VuePress's temp folder. The
`ApiOperations`, `ApiSchemas` and `WsCommands` components render it, so the
[reference](../api/reference.md), [schemas](../api/schemas.md),
[commands](../api/commands.md) and each REST page's endpoint list can't drift
from the code. Restart `run dev` after regenerating the spec.

## Writing pages

- Every doc meant for readers lives here: the guide, concepts, the API by
  area, writing plugins, development. The AudioPi repository keeps only
  `docs/DESIGN.md`, the API contracts (`docs/api/`), `TODO.md`, and plans and
  reviews; its `README.md` links here.
- One topic per page; the sidebar is in `config.ts`.
- Mark what isn't built yet: `<Badge text="planned" type="warning" />`, or a
  `::: warning` block.
- Keep `<placeholders>` inside backticks: bare angle brackets are read as
  HTML tags.
- When a page explains something the code does, the source of truth is the
  code and `docs/` in the AudioPi repository; update the website when
  they change.
