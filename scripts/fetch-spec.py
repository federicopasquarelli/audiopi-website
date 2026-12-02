#!/usr/bin/env python3
"""Copy AudioPi's OpenAPI spec into spec/openapi.json.

The API pages are built from that copy, committed with the site, so a build
needs no AudioPi checkout and the pages match the spec they were written
against. Run it (`./dev.sh spec`) after an API change, then commit the copy
with the pages that describe the change.

The source is AUDIOPI_SPEC_SOURCE, from the environment or from `.env` in
this repository (see `.env.example`):

- a path to an `openapi.json`, absolute, or relative to this repository
  (default: `../audiopi/docs/api/openapi.json`, the spec `cargo test` writes);
- or an `http(s)://` URL, such as a device's `/api/v1/openapi.json`.

The copy is written as the AudioPi repository writes the spec (sorted keys,
two-space indent), so copies from a device and from a checkout compare equal.

    scripts/fetch-spec.py            fetch it, and say what changed
    scripts/fetch-spec.py --check    only warn when a path source differs
                                     from the copy (dev.sh, before dev and
                                     build; a URL is never fetched for this)
"""

import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(ROOT, "spec", "openapi.json")
DEFAULT_SOURCE = "../audiopi/docs/api/openapi.json"
VAR = "AUDIOPI_SPEC_SOURCE"


def from_dotenv() -> str | None:
    """VAR's value in `.env`: `KEY=value` lines, optionally quoted. The file
    is read, never executed."""
    path = os.path.join(ROOT, ".env")
    if not os.path.exists(path):
        return None
    value = None
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line.startswith("export "):
                line = line[len("export ") :].lstrip()
            key, sep, rest = line.partition("=")
            if sep and key.strip() == VAR:
                rest = rest.strip()
                if len(rest) >= 2 and rest[0] == rest[-1] and rest[0] in "'\"":
                    rest = rest[1:-1]
                value = rest
    return value or None


def source() -> str:
    return os.environ.get(VAR) or from_dotenv() or DEFAULT_SOURCE


def is_url(src: str) -> bool:
    return src.startswith(("http://", "https://"))


def local_path(src: str) -> str:
    return os.path.normpath(os.path.join(ROOT, os.path.expanduser(src)))


def read(src: str) -> bytes:
    if is_url(src):
        request = urllib.request.Request(src, headers={"Accept": "application/json"})
        with urllib.request.urlopen(request, timeout=20) as response:
            return response.read()
    with open(local_path(src), "rb") as f:
        return f.read()


def normalized(raw: bytes, src: str) -> tuple[str, dict]:
    try:
        spec = json.loads(raw)
    except ValueError as e:
        sys.exit(f"{src} isn't JSON: {e}")
    if not isinstance(spec, dict) or "openapi" not in spec or not isinstance(spec.get("paths"), dict):
        sys.exit(f"{src} isn't an OpenAPI spec (no `openapi` or `paths`)")
    return json.dumps(spec, indent=2, ensure_ascii=False, sort_keys=True) + "\n", spec


def current() -> str | None:
    try:
        with open(DEST, encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return None


def check() -> None:
    src = source()
    if is_url(src) or not os.path.exists(local_path(src)):
        return
    text, _ = normalized(read(src), src)
    if text != current():
        print(f"warning: spec/openapi.json differs from {src}; `./dev.sh spec` updates it", file=sys.stderr)


def fetch() -> None:
    src = source()
    try:
        raw = read(src)
    except FileNotFoundError:
        sys.exit(f"no spec at {local_path(src)}: set {VAR} in .env (see .env.example)")
    except OSError as e:
        sys.exit(f"couldn't fetch {src}: {e}")
    text, spec = normalized(raw, src)
    old = current()
    if text == old:
        print(f"spec/openapi.json is up to date with {src}")
        return
    os.makedirs(os.path.dirname(DEST), exist_ok=True)
    tmp = DEST + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(text)
    os.replace(tmp, DEST)
    version = spec.get("info", {}).get("version", "?")
    paths = len(spec["paths"])
    if old is None:
        print(f"spec/openapi.json written from {src} (version {version}, {paths} paths)")
        return
    before = set(json.loads(old).get("paths", {}))
    added = sorted(set(spec["paths"]) - before)
    removed = sorted(before - set(spec["paths"]))
    print(f"spec/openapi.json updated from {src} (version {version}, {paths} paths)")
    for p in added:
        print(f"  + {p}")
    for p in removed:
        print(f"  - {p}")
    if not added and not removed:
        print("  (same paths; schemas or descriptions changed)")


def main() -> None:
    if sys.argv[1:] == ["--check"]:
        check()
    elif sys.argv[1:]:
        sys.exit(__doc__)
    else:
        fetch()


if __name__ == "__main__":
    main()
