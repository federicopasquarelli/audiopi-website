---
title: API explorer
---

# API explorer

Every endpoint in the OpenAPI spec, generated from it. Each area's [REST page](./rest/index.md) shows
its own endpoints the same way. Requests can't be sent from here: the
device doesn't accept them from this site's origin. To try the API, open
Swagger UI on a device running a debug build, at `/api/docs`
(`http://localhost:7680/api/docs` with `./dev.sh run`).

<ApiSpec />
