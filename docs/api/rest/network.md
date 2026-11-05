# Network

Wi-Fi, Ethernet and the setup hotspot. State is pushed on the `network`
topic. `backend` says what manages the network: `network_manager`, `fake`
(development: simulated networks, every password is `password`) or `none`
(not managed: no Wi-Fi step in the wizard, no Wi-Fi card in Settings).

## State

`GET /network` → `NetworkState`:

```json
{
  "backend": "network_manager", "wifi": true, "ethernet": false, "wifi_ssid": null,
  "hotspot": { "ssid": "AudioPi-Setup-A1B2", "address": "10.42.0.1" },
  "networks": [{ "ssid": "Home", "signal": 82, "secure": true, "saved": false }],
  "scanned_ms": 1792573523232, "connecting": null, "error": null, "hostname": "audiopi"
}
```

`networks` has one entry per name (the strongest access point), no hidden
networks, strongest first. While the hotspot is open it's the list from
before it opened.

## Calls

| Call | Body | Answers | WebSocket |
|---|---|---|---|
| `POST /network/wifi/scan` | – | The state with the new list | `network.wifi_scan` |
| `POST /network/wifi/connect` | `{"ssid", "password"}` (`password` left out for open or saved networks) | **At once**, `202` with `connecting` set. The outcome is a later `network.state`: `wifi_ssid` on success, `error` (`{ssid, code, message}`: `wrong_password`, `not_found`, `failed`) on failure | `network.wifi_connect` |
| `POST /network/wifi/forget` | `{"ssid"}` | The new state; leaves the network at once if it's in use | `network.wifi_forget` |

| Status | `code` | When |
|---|---|---|
| 404 | `not_found` | Forget: nothing saved for that network |
| 409 | `no_wifi` | No Wi-Fi that AudioPi manages |
| 409 | `busy` | A join is under way |
| 422 | `invalid_params` | SSID not 1–32 bytes, or password not 8–63 characters (or 64 hex digits) |
| 502 | `network_error` | NetworkManager failed |

::: tip Joining from the hotspot
`connect` answers before joining because joining takes the device off the
hotspot: the phone that asked loses its connection right after. Show the user
where to go next (`http://audiopi.local`) before you send it.
:::

## Endpoints

<ApiOperations tag="network" />
