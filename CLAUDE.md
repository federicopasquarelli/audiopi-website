# CLAUDE.md

AudioPi's documentation website (VuePress 2, default theme). AudioPi itself
is the sibling repository `../audiopi` (its `CLAUDE.md` has the project's
rules); the API pages are generated from its `docs/api/openapi.json`.

- **Never install anything on the host.** npm runs in Docker through
  `./dev.sh` (`./dev.sh npm <args>` for anything else).
- **Never run builds yourself unless the user says to** (`./dev.sh build`,
  `./dev.sh`); ask the user to run them and share the output.
- When a page explains something the code does, the source of truth is the
  code and `docs/` in the AudioPi repository.
- Page conventions: `docs/development/website.md`.
