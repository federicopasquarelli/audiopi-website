# AudioPi website

The documentation website: a [VuePress 2](https://vuejs.press) site with the
default theme. Nothing is installed on the host; npm runs in Docker:

```sh
scripts/docs.sh install        # once, and after package.json changes
scripts/docs.sh run dev        # http://localhost:8080
scripts/docs.sh run build      # → website/docs/.vuepress/dist
```

The API reference pages are generated at build time from
`docs/api/openapi.json` (`docs/.vuepress/openapi.ts`). More in
`docs/development/website.md`.
