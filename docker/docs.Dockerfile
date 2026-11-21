# Node for the documentation website (dev.sh), plus git: VuePress's
# git plugin reads each page's history for "Last updated" and contributors.
# Bump the tag in dev.sh when changing this file.
ARG NODE_IMAGE=node:24.21.0-alpine3.24
FROM ${NODE_IMAGE}

RUN apk add --no-cache git \
    # The repository is mounted at /src and may look owned by someone else
    # inside the container (Docker Desktop's file sharing).
    && git config --system --add safe.directory /src
