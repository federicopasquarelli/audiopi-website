# AudioPi website

AudioPi's documentation website: a [VitePress](https://vitepress.dev) site
with the default theme. AudioPi itself is in its own repository
(`federicopasquarelli/audiopi`).

Nothing is installed on the host; npm runs in Docker:

```sh
./dev.sh                 # dev server in the background: http://localhost:8080
./dev.sh logs | stop     # follow its log, stop it
./dev.sh run             # the dev server in the foreground
./dev.sh build           # static site in docs/.vitepress/dist
./dev.sh install         # after package.json changes
./dev.sh spec            # copy AudioPi's API spec into spec/openapi.json
```

The API pages show `spec/openapi.json` with vitepress-openapi
(`docs/.vitepress/theme/index.ts`), a copy of the AudioPi repository's
`docs/api/openapi.json`. `./dev.sh spec` refreshes it from
`AUDIOPI_SPEC_SOURCE` in `.env` (see `.env.example`; default: the audiopi
checkout next to this one). More in `docs/development/website.md`.
