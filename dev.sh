#!/usr/bin/env bash
# AudioPi's documentation website (VuePress). npm runs in Docker, in the
# pinned Node image plus git (docker/docs.Dockerfile); nothing is installed on
# the host.
#
#   ./dev.sh [dev]     dev server in the background at http://localhost:8080,
#                      rebuilding on save; installs the packages the first time
#   ./dev.sh run       the dev server in the foreground (to see why it stopped)
#   ./dev.sh build     the static site in docs/.vuepress/dist
#   ./dev.sh logs | stop
#   ./dev.sh install   (re)install the packages, after package.json changes
#   ./dev.sh npm <args>   any other npm command
#
# The API pages are generated from the AudioPi repository's
# docs/api/openapi.json, mounted read-only from AUDIOPI_REPO (default: the
# audiopi checkout next to this one). DOCS_PORT=<port> picks another port.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
AUDIOPI_REPO="${AUDIOPI_REPO:-$ROOT/../audiopi}"
SPEC_DIR="$AUDIOPI_REPO/docs/api"
NODE_IMAGE="${NODE_IMAGE:-node:24.21.0-alpine3.24}"
DOCS_IMAGE="audiopi-dev-docs:1"
CONTAINER="audiopi-docs"
PORT="${DOCS_PORT:-8080}"

if [[ ! -f "$SPEC_DIR/openapi.json" ]]; then
  echo "no spec at $SPEC_DIR/openapi.json: set AUDIOPI_REPO to the audiopi checkout" >&2
  exit 1
fi
SPEC_DIR="$(cd "$SPEC_DIR" && pwd)"

# Docker Desktop can serve stale copies of replaced files; refresh recent edits.
python3 -I "$ROOT/scripts/docker-sync.py" "$SPEC_DIR"

if ! docker image inspect "$DOCS_IMAGE" >/dev/null 2>&1; then
  docker build -q --build-arg NODE_IMAGE="$NODE_IMAGE" -t "$DOCS_IMAGE" \
    -f "$ROOT/docker/docs.Dockerfile" "$ROOT/docker" >/dev/null
fi
if ! docker volume inspect audiopi-npm-cache >/dev/null 2>&1; then
  docker run --rm -v audiopi-npm-cache:/npm-cache "$DOCS_IMAGE" chown "$(id -u):$(id -g)" /npm-cache
fi

# npm [docker run options --] <npm args>
npm_in_docker() {
  local args=()
  while [[ $# -gt 0 && "$1" != "--" ]]; do args+=("$1"); shift; done
  [[ "${1:-}" == "--" ]] && shift
  if [[ " ${args[*]} " != *" -d "* && -t 0 && -t 1 ]]; then args+=(-it); fi
  docker run --rm "${args[@]}" \
    --user "$(id -u):$(id -g)" \
    -e HOME=/tmp -e npm_config_cache=/npm-cache -e npm_config_update_notifier=false \
    -e AUDIOPI_SPEC=/audiopi-api/openapi.json \
    -v audiopi-npm-cache:/npm-cache \
    -v "$ROOT":/src -w /src \
    -v "$SPEC_DIR":/audiopi-api:ro \
    "$DOCS_IMAGE" npm "$@"
}

cmd="${1:-dev}"
[[ "$cmd" == install || "$cmd" == npm || -d "$ROOT/node_modules" ]] || npm_in_docker -- install

case "$cmd" in
  dev)
    docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
    # Docker Desktop: --network host doesn't reach this PC, so publish the port.
    npm_in_docker -d --name "$CONTAINER" -p "127.0.0.1:$PORT:8080" -- run dev >/dev/null
    for _ in $(seq 120); do
      curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && break
      if ! docker container inspect "$CONTAINER" >/dev/null 2>&1; then
        echo "the docs server stopped; run \`./dev.sh run\` to see why" >&2
        exit 1
      fi
      sleep 0.5
    done
    echo "docs running: http://localhost:$PORT  (./dev.sh logs | stop)"
    ;;
  run)
    docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
    npm_in_docker -p "127.0.0.1:$PORT:8080" -- run dev
    ;;
  build)
    npm_in_docker -- run build
    echo "docs/.vuepress/dist"
    ;;
  install)
    npm_in_docker -- install
    ;;
  npm)
    shift
    npm_in_docker -- "$@"
    ;;
  logs)
    docker logs -f "$CONTAINER"
    ;;
  stop)
    docker rm -f "$CONTAINER" >/dev/null 2>&1 && echo "stopped" || echo "not running"
    ;;
  *)
    echo "usage: ./dev.sh [dev|run|build|logs|stop|install|npm <args>]" >&2
    exit 1
    ;;
esac
