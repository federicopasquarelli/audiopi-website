# install.sh, uninstall.sh and shipping

## The scripts

Both run **as root** through `audiopi-plugin-install@<id>.service` /
`-uninstall@`. `/usr/libexec/audiopi/plugin-script` only runs them if the
plugins folder, the plugin's folder and the script are root-owned and not
writable by others.

```sh
#!/bin/sh
# What <plugin> needs (run as root by audiopi-plugin-install@<id>.service).
set -eu
DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends <packages>
```

- **`set -eu`.** If the script fails, the plugin stays not installed and its
  `error` (shown on the Plugins page) says why. The script's output is in the
  journal of its unit.
- **Only what this plugin needs.** Anything the whole system needs belongs in
  `os/`.
- **Mask services first.** If a package brings its own systemd service, mask
  it *before* installing it, so it never starts (see
  `plugins/airplay/install.sh`). The plugin runs the program itself.
- **`uninstall.sh` undoes `install.sh`**, except shared, harmless
  dependencies.
- **Idempotent:** running a script twice must work.
- An empty script (`set -eu` and nothing else) is fine when nothing is
  needed.

One install or uninstall runs at a time (the scripts run the package
manager); others are refused with `busy`.

## Trying it

**Dev stack** (`./dev.sh run`): plugins come straight from `plugins/` and
their programs from the debug build. Installing only logs, because there's no
root in the container, so a plugin that depends on packages won't find them
there: fake the program, or try it on a Pi.

**Dev Pi:**

```sh
./dev.sh pi-setup <user>@<host>   # copies manifests + scripts to /usr/lib/audiopi/plugins
./dev.sh deploy <user>@<host>     # cross-builds the programs into /opt/audiopi-dev/plugins
```

Run `pi-setup` again whenever `plugin.toml` or the scripts change; `deploy`
is enough for code changes (and warns when manifests differ). Then install the
plugin from the Plugins page: `install.sh` really runs as root there, and
`./dev.sh pi-logs <user>@<host>` shows its output and the plugin's.

## Not there yet

- `Playable::Proxy` (streams a plugin assembles itself) and `live` inputs.
- Core sign-in flows (OAuth with a callback). Use `secret` settings for keys,
  and the view's `links` and `input` for an OAuth flow where the user pastes
  a code back.
- Resource limits per plugin, scoped API tokens, `requires` checks.
- Plugins from outside the image (a signed index).
- The conformance suite every source will have to pass.
- On the image the root is read-only, so how `install.sh` installs packages
  there is an [open question](../project/open-questions.md).

## Checklist

- [ ] `plugins/<id>/` with `plugin.toml`, `install.sh`, `uninstall.sh`, a
      crate named `audiopi-plugin-<id>`.
- [ ] The right `kind`, only the capabilities it really supports, strings in
      **English** for every key, and in the UI's other
      languages (da, de, es, fr, it, pt, sv).
- [ ] `configure` reports a status every time and handles every change.
- [ ] No secret in logs, and no source-specific code outside
      `plugins/<id>/`.
- [ ] Wrapped programs go through `ap_source::process` and can be replaced by
      a fake in tests.
- [ ] Tests with `test_host()`, and `./dev.sh check` passes.
- [ ] System packages only in `install.sh` (undone by `uninstall.sh`); scripts
      that can run twice.
- [ ] Tried in `./dev.sh run`, and on a Pi when it touches hardware, audio or
      packages.
- [ ] DESIGN.md and CLAUDE.md updated if it changes the contract or adds a
      source.
