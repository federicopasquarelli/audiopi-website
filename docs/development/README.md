# Development

## Requirements

- Linux or macOS with **Docker** (Docker Desktop works).
- Nothing else. **Don't install Rust, Node or other toolchains on the host.**
  Every tool runs in a container: `scripts/cargo.sh` (Rust, image
  `audiopi-dev-rust`), `scripts/npm.sh` (Node, for the web app) and
  `scripts/docs.sh` (Node, for this website). Caches live in Docker volumes.

## The repository

```
audiopi/
├─ core/                 Rust workspace
│  ├─ crates/            audiopid, apctl and the ap-* crates
│  └─ sources/           built-in sources (src-local)
├─ plugins/              plugins: spotify, airplay, bluetooth, soundcloud, bandcamp
├─ ui/                   npm workspaces
│  ├─ packages/api       typed API client (openapi-fetch + WebSocket)
│  └─ apps/web           the Vue app
├─ os/                   device OS: packages, overlays, systemd units, dev-Pi setup
├─ docker/               dev toolchain and dev-stack images (Rust, MPD)
├─ scripts/              cargo.sh, npm.sh, docs.sh (Docker wrappers), helpers
├─ docs/                 DESIGN.md, plugins.md, api/ (REST, WebSocket, OpenAPI)
├─ website/              this documentation website (VuePress)
└─ dev.sh                the development helper
```

## First run

```sh
./dev.sh run        # builds the web app, audiopid and the plugins, then starts it
```

Open <http://localhost:7680>. Data goes to `data/dev`. The first visit opens
the setup wizard. Swagger UI over the spec is at
<http://localhost:7680/api/docs>.

## Everyday commands

```sh
./dev.sh run              # build everything and (re)start
./dev.sh start            # restart audiopid without building
./dev.sh watch            # rebuild the web app on save; just reload the browser
./dev.sh logs             # follow audiopid's log (mpd-logs: MPD's)
./dev.sh stop
./dev.sh apctl watch      # CLI client; also `system`, `settings get`, `settings set device.name=Kitchen`
./dev.sh testlib          # a fake library (silent WAVs with covers) in data/dev/music
./dev.sh audio on         # MPD → this PC's speakers; off | status
./dev.sh test             # Rust tests
./dev.sh check            # everything CI checks: fmt, clippy, tests, lint, typecheck, build
./dev.sh shots            # headless Chrome screenshots (phone + desktop) → data/dev/shots
./dev.sh shots setup      # screenshots of the wizard's steps
./dev.sh docs             # this website at http://localhost:8080 (docs build | logs | stop)
```

Running the tools directly:

```sh
scripts/cargo.sh test --workspace                         # also regenerates docs/api/openapi.json
scripts/cargo.sh clippy --workspace --all-targets -- -D warnings
scripts/cargo.sh fmt --all
scripts/npm.sh run build | run lint | run typecheck       # runs in ui/
scripts/npm.sh exec -w @audiopi/web -- shadcn-vue@2.8.2 add <component> -y
```

## No frontend server

The web app is a static build in `ui/apps/web/dist` that `audiopid` serves
itself: read from disk in debug builds, embedded in release builds.
`./dev.sh watch` rebuilds it, and a browser reload shows the change. Vite is
only the bundler.

## Next

- [The dev stack](./dev-stack.md): what's simulated and how.
- [A dev Pi](./dev-pi.md): running on real hardware.
- [Conventions](./conventions.md): the rules the code follows.
- [Changing the API](./api-changes.md).
