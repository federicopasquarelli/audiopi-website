#!/usr/bin/env python3
"""Make recent edits visible to Docker Desktop containers.

Docker Desktop shares the project with its VM, and that share can keep
serving the old content of a file that an editor *replaced* (wrote a new file
and renamed it over the old one) instead of writing into it. Rewriting the
same bytes into the existing file fixes it. This does that for every file
changed since the previous run (tracked by a stamp file), so it's cheap to run
before every container. Called by dev.sh, with the AudioPi repository's
docs/api folder (the spec) as an extra directory to check.

    scripts/docker-sync.py [-v] [extra-dir ...]
"""

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAMP = os.path.join(ROOT, ".docker-sync-stamp")
DIRS = ["docs", "scripts", "docker"]
SKIP = {"node_modules", "dist", ".git", ".temp", ".cache"}


def main() -> None:
    since = os.path.getmtime(STAMP) if os.path.exists(STAMP) else 0.0
    extra = [arg for arg in sys.argv[1:] if arg != "-v"]
    count = 0
    for top in [os.path.join(ROOT, d) for d in DIRS] + extra:
        for dirpath, dirnames, filenames in os.walk(top):
            dirnames[:] = [d for d in dirnames if d not in SKIP]
            for name in filenames:
                path = os.path.join(dirpath, name)
                try:
                    if os.path.getmtime(path) <= since:
                        continue
                    with open(path, "rb") as f:
                        data = f.read()
                    with open(path, "r+b") as f:  # same inode, same bytes
                        f.write(data)
                        f.truncate()
                    count += 1
                except OSError:
                    continue
    with open(STAMP, "w") as f:
        f.write("")
    if count and "-v" in sys.argv:
        print(f"docker-sync: refreshed {count} files", file=sys.stderr)


if __name__ == "__main__":
    main()
