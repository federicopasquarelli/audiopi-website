#!/usr/bin/env bash
# AudioPi's documentation website (VitePress). npm runs in Docker, in the
# pinned Node image plus git (the Dockerfile's dev stage); nothing is installed on
# the host.
#
#   ./dev.sh [dev]     dev server in the background at http://localhost:8080,
#                      rebuilding on save; installs the packages the first time
#   ./dev.sh run       the dev server in the foreground (to see why it stopped)
#   ./dev.sh build     the static site in docs/.vitepress/dist
#   ./dev.sh logs | stop
#   ./dev.sh install   (re)install the packages, after package.json changes
#   ./dev.sh spec      copy AudioPi's OpenAPI spec into spec/openapi.json,
#                      from AUDIOPI_SPEC_SOURCE in .env (scripts/fetch-spec.py)
#   ./dev.sh npm <args>   any other npm command
#
# The API pages are generated from spec/openapi.json, the copy of AudioPi's
# spec committed here; dev and build warn when it differs from the source.
# DOCS_PORT=<port> picks another port.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
DOCS_IMAGE="audiopi-dev-docs:2"
CONTAINER="audiopi-docs"
PORT="${DOCS_PORT:-8080}"

cmd="${1:-dev}"

if [[ "$cmd" == spec ]]; then
  exec python3 -I "$ROOT/scripts/fetch-spec.py"
fi
if [[ ! -f "$ROOT/spec/openapi.json" ]]; then
  echo "no spec/openapi.json: run \`./dev.sh spec\` (source: AUDIOPI_SPEC_SOURCE in .env)" >&2
  exit 1
fi
if [[ "$cmd" == dev || "$cmd" == run || "$cmd" == build ]]; then
  python3 -I "$ROOT/scripts/fetch-spec.py" --check
fi

# Docker Desktop can serve stale copies of replaced files; refresh recent edits.
python3 -I "$ROOT/scripts/docker-sync.py"

if ! docker image inspect "$DOCS_IMAGE" >/dev/null 2>&1; then
  # The Node version is pinned in the Dockerfile; NODE_IMAGE=<image> overrides it.
  docker build -q ${NODE_IMAGE:+--build-arg NODE_IMAGE="$NODE_IMAGE"} \
    --target dev -t "$DOCS_IMAGE" "$ROOT" >/dev/null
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
    -v audiopi-npm-cache:/npm-cache \
    -v "$ROOT":/src -w /src \
    "$DOCS_IMAGE" npm "$@"
}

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
    echo "docs/.vitepress/dist"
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
    echo "usage: ./dev.sh [dev|run|build|logs|stop|install|spec|npm <args>]" >&2
    exit 1
    ;;
esac
