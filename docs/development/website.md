# This website

The documentation website is a VitePress site with the default theme, in
its own repository, `federicopasquarelli/audiopi-website`, next to the
AudioPi checkout. Like every other tool, it runs in Docker, through that
repository's `dev.sh`:

```sh
./dev.sh                       # dev server in the background: http://localhost:8080
./dev.sh logs | stop           # follow its log, stop it
./dev.sh run                   # the dev server in the foreground (to see why it stopped)
./dev.sh build                 # static site in docs/.vitepress/dist
./dev.sh install               # once, and after package.json changes
./dev.sh spec                  # copy AudioPi's API spec into spec/openapi.json
```

The first `./dev.sh` installs the site's packages. `DOCS_PORT=<port>` picks
another port.

The API pages are built from `spec/openapi.json`, this repository's copy
of AudioPi's spec, so the site builds without an AudioPi checkout and its
pages match the spec they were written against. `./dev.sh spec`
(`scripts/fetch-spec.py`) refreshes it from `AUDIOPI_SPEC_SOURCE`, set in
`.env` (git-ignored; copy `.env.example`): a path to an `openapi.json`,
absolute or relative to this repository (default
`../audiopi/docs/api/openapi.json`, the one `cargo test` writes), or a
device's `http://<host>/api/v1/openapi.json`. It checks that the file is an
OpenAPI spec, writes it as AudioPi writes it (sorted keys), and lists the
paths added or removed. `./dev.sh`, `run` and `build` warn when the copy
differs from a path source. After an API change, run it and commit the copy
with the pages that describe the change.

It runs in its own small image, `audiopi-dev-docs` (the `Dockerfile`'s `dev`
stage: the pinned Node image plus `git`), built by `dev.sh` the first time.
`git` is there for VitePress's "Last updated" date, which it reads from
each page's history. A page that isn't committed yet shows none.

To host the site, the same `Dockerfile`, built to its last stage, builds the
site on top of the `dev` stage and serves it with nginx
(`docker/nginx.conf.template`) on `$PORT`, 10000 by default, as a Render
Docker web service expects. The Node version is pinned there only; after
changing the `dev` stage, bump `DOCS_IMAGE`'s tag in `dev.sh`. Without the
full git history in the build context, the "Last updated" dates are
missing or wrong.

## Layout

```
audiopi-website/
├─ dev.sh                       the Docker wrapper
├─ .env.example                 AUDIOPI_SPEC_SOURCE, for ./dev.sh spec
├─ Dockerfile                   dev stage (dev.sh) and the hosted site
├─ docker/nginx.conf.template   nginx for the hosted site
├─ scripts/docker-sync.py       refreshes files Docker Desktop serves stale
├─ scripts/fetch-spec.py        copies AudioPi's spec into spec/
├─ spec/openapi.json            AudioPi's API spec, the copy the API pages use
├─ package.json
└─ docs/
   ├─ index.md                  the home page (one component: Landing.vue)
   ├─ guide/  concepts/  api/  plugins/  development/  project/
   │                            each folder's own page is its index.md
   ├─ public/                   logo and favicon
   └─ .vitepress/
      ├─ config.mts             navbar, sidebar, search, edit links, analytics
      └─ theme/
         ├─ index.ts            the default theme and the components
         ├─ style.css           the accent colour and font
         └─ components/         Landing, ArchitectureDiagram, ApiSpec
```

## Generated pages

The API pages show `spec/openapi.json` (the copy of the spec `cargo test`
writes from the Rust handlers) with
[vitepress-openapi](https://vitepress-openapi.vercel.app), so they can't
drift from the spec. The pages use `ApiSpec` (`theme/components/ApiSpec.vue`,
around its `OASpec` component): the whole spec on the
[API explorer](../api/explorer.md), one area's endpoints on each REST page
(`<ApiSpec :tags="['player', 'phones']" />`). `ApiSpec` also does
vitepress-openapi's setup, and the theme loads it as its own chunk, so
vitepress-openapi and the spec reach only those pages. The spec is imported
as JSON, so the dev server picks up `./dev.sh spec` on its own. The pages
can't send requests (the device sends CORS headers only to the phone app's
origins), so the playground is hidden.

## Writing pages

- Every doc meant for readers lives here: the guide, concepts, the API by
  area, writing plugins, development. The AudioPi repository keeps only
  `docs/DESIGN.md`, the API contracts (`docs/api/`), `TODO.md`, and plans and
  reviews; its `README.md` links here.
- One topic per page; the sidebar is in `config.mts`, and a new page needs
  an entry there with its title.
- Mark what isn't built yet: `<Badge text="planned" type="warning" />`, or a
  `::: warning` block. Alternatives in several languages go in a
  `::: code-group`, each code block labelled (`` ```sh [curl] ``).
- Keep `<placeholders>` inside backticks: bare angle brackets are read as
  HTML tags.
- When a page explains something the code does, the source of truth is the
  code and `docs/` in the AudioPi repository; update the website when
  they change.
