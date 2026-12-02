---
title: Endpoint reference
---

# Endpoint reference

Every REST endpoint, generated from the OpenAPI spec
(`docs/api/openapi.json`, written by `cargo test` from the Rust handlers,
and copied into the website with every API change).
Click an endpoint to see its parameters, request body and responses; type
names link to the [schemas](./schemas.md).

The device also serves the spec at `GET /api/v1/openapi.json`, and debug
builds serve Swagger UI over it at `/api/docs`.

<ApiOperations />
