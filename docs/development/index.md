# Development

## Requirements

You need Linux or macOS with Docker (Docker Desktop works), and nothing
else. Don't install Rust, Node or other toolchains on the host: every tool
runs in a container: `scripts/cargo.sh` (Rust, image
`audiopi-dev-rust`) and `scripts/npm.sh` (Node, for the web app); this
website has its own repository and `dev.sh` ([This website](./website.md)).
Caches live in Docker volumes. Builds are incremental: the Rust build folder
(volume `audiopi-cargo-target`) is kept between runs, and after each build
`scripts/cargo.sh` deletes what the last three days with builds didn't use,
so it stays at about what your builds need. Past 10 GB
(`AUDIOPI_TARGET_MAX_GB`) it keeps only what the last 24 hours used, then
drops the incremental caches. Dev builds carry line numbers only, no full
debug info: all of `check`'s builds take about 6 GB.
`./dev.sh clean` frees more at once.

## The repository

```
audiopi/
├─ core/                 Rust workspace
│  ├─ crates/            audiopid, apctl and the ap-* crates
│  └─ sources/           built-in sources (src-local)
├─ plugins/              one folder per plugin (spotify, airplay, bluetooth, radio…)
├─ ui/                   npm workspaces
│  ├─ packages/api       typed API client (openapi-fetch + WebSocket)
│  ├─ apps/web           the Vue app
│  └─ apps/mobile        the phone app (Capacitor around apps/web's build)
├─ os/                   device OS: packages, overlays, systemd units, dev-Pi setup
├─ docker/               dev toolchain and dev-stack images (Rust, PipeWire)
├─ scripts/              cargo.sh, npm.sh (Docker wrappers), helpers
├─ docs/                 DESIGN.md, api/ (REST and WebSocket contracts, OpenAPI), plans and reviews
└─ dev.sh                the development helper
```

## First run

```sh
./dev.sh run        # builds the web app, audiopid and the plugins, then starts it
```

Open `http://localhost:7680`. Data goes to `data/dev`. The first visit opens
the setup wizard. Swagger UI over the spec is at
`http://localhost:7680/api/docs`.

## Everyday commands

```sh
./dev.sh run              # build everything and (re)start
./dev.sh start            # restart audiopid without building
./dev.sh watch            # rebuild the web app on save; just reload the browser
./dev.sh logs             # follow audiopid's log (pipewire-logs: PipeWire's)
./dev.sh stop
./dev.sh apctl watch      # CLI client; also `system`, `settings get`, `settings set device.name=Kitchen`
./dev.sh testlib          # a fake library (silent WAVs with covers) in data/dev/music
./dev.sh audio on         # play through this PC's speakers; off | status
./dev.sh test             # Rust tests
./dev.sh check            # formats the Rust code, then everything else CI checks: clippy, tests, lint, typecheck, build
./dev.sh clean            # free space in the Rust build volume (incremental caches)
./dev.sh shots            # headless Chrome screenshots (phone + desktop) → data/dev/shots
./dev.sh shots setup      # screenshots of the wizard's steps
./dev.sh app              # the phone app: UI built for it, copied into the Android project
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
- [A dev Pi](./dev-pi.md): running it on real hardware.
- [The phone app](./phone-app.md): the web UI in an Android app, run from Android Studio.
- [AudioPi on a desktop](./desktop-app.md): audiopid's desktop platform and the tray app that runs it.
- [Conventions](./conventions.md): the rules the code follows.
- [Changing the API](./api-changes.md).
