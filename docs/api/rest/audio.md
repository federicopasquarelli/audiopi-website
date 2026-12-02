# Audio output

The sound goes to the built-in audio, a USB DAC, or an I²S HAT. The
choice is the `audio.output` setting (`PATCH /settings`). Changing it writes
the boot configuration; the new output works after a reboot. State is pushed
on the `audio` topic.

## Outputs

`GET /audio/outputs` → every output, built-in and USB first, then HATs by
maker:

```json
[
  { "id": "builtin", "vendor": "", "name": "Built-in audio", "kind": "builtin", "overlay": null },
  { "id": "usb", "vendor": "", "name": "USB DAC", "kind": "usb", "overlay": null },
  { "id": "hat:allo-boss", "vendor": "Allo", "name": "Boss DAC / MiniBoss", "kind": "hat",
    "overlay": "allo-boss-dac-pcm512x-audio" }
]
```

Clients name `builtin` and `usb` in their own language.

## State

`GET /audio` → `AudioState`:

```json
{
  "output": "hat:allo-boss", "status": "reboot_required", "error": null,
  "cards": [{ "index": 0, "id": "vc4hdmi0", "name": "vc4-hdmi-0", "kind": "builtin" }]
}
```

| `status` | |
|---|---|
| `applying` | Writing the boot configuration |
| `reboot_required` | Written; works after `POST /system/reboot` |
| `active` | A sound card of the output's kind is there |
| `not_detected` | Rebooted, but no such card |
| `failed` | `error` says why |

`cards` are the sound cards the system has now, checked every 5 s.

## Sound settings

`audio.sample_rate` (`0` follows the source), `audio.mono` and
`audio.direct` (direct output, bit-perfect) are settings too, applied at
once through PipeWire. See the
[settings reference](../../guide/settings.md).

## Endpoints

<ApiSpec :tags="['audio']" />
