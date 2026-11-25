# The phone app

<Badge text="Android, in testing" type="warning" />

The phone app is AudioPi's web UI inside a native WebView, built with
[Capacitor](https://capacitorjs.com). It has no UI code of its own: the app
and the browser run the same bundle, so the views, components, routing and
plugins' UI are the same. iOS comes later, because its builds need a Mac.

```
ui/apps/mobile/
├─ capacitor.config.ts   app id, name, webDir (../web/dist-app), androidScheme
├─ package.json          @capacitor/core, android, app, cli
├─ tailnet/              Go: the app's own node on the private network (tsnet) and its proxy
└─ android/              the Android project (generated once, kept in git)
   └─ app/libs/tailnet.aar   built from tailnet/ by scripts/gomobile.sh (not in git)
```

## Running it on an Android phone

You need Android Studio on the PC (it brings the Android SDK, Gradle and a
JDK), and a phone with USB debugging on (Settings → About phone, tap
*Build number* seven times, then Developer options → USB debugging).

```sh
./dev.sh app      # the tailnet library if its Go code changed, the UI built for the app, copied into android/ (cap sync)
```

The first `./dev.sh app` builds a Docker image with Go, gomobile, the
Android SDK and the NDK (a few GB, `audiopi-dev-gomobile`) and compiles the
tailnet library, which takes a few minutes. After that the library is only
rebuilt when `ui/apps/mobile/tailnet` changes. It's built for arm64 phones
only; `AUDIOPI_APP_TARGET=android/arm64,android/amd64 scripts/gomobile.sh`
adds the emulator.

If Android Studio says the project's Gradle is incompatible with the Gradle
JVM, pick **Use JVM 21**: Capacitor 8 is built for Java 21.

1. In Android Studio, open `ui/apps/mobile/android` (the first sync
   downloads Gradle and the Android libraries).
2. Plug in the phone and accept the debugging prompt on it. It appears in
   the device list next to *Run*.
3. Press **Run**. The app opens on its address screen.
4. Type the AudioPi's address: the Pi's IP (`192.168.1.20`), or
   `http://<this PC's IP>:7680` to use the [dev stack](./dev-stack.md)
   (`./dev.sh run`) from the phone on the same Wi-Fi.

After a UI change, run `./dev.sh app` again and press **Run**. To debug
the WebView, open `chrome://inspect` in Chrome on the PC while the app is
running (debug builds only).

`.local` names don't always resolve on Android. Use the IP address if
`audiopi.local` doesn't connect.

## Away from home

<Badge text="not tried on a phone yet" type="warning" />

The app has its own node on the owner's private network, the same one the
AudioPi Anywhere plugin puts the device on, so no other app is needed on
the phone:

1. On the device, install the AudioPi Anywhere plugin and sign in from its
   card.
2. In the app's address screen, **AudioPi Anywhere → Sign in**. The sign-in
   page opens in the browser: sign in to the same account and connect the
   phone, then come back to the app.
3. The AudioPis on the network are listed. **Connect** to one. Its address
   (`http://<name>.<network>.ts.net`) works at home and away. The address
   screen still offers the last address you typed, so going back to the
   Pi's home address doesn't mean typing it again.

The phone stays signed in: the node starts with the app. **Sign out** on the
address screen (Settings → General → *Change device*) removes the phone
from the account's devices.

How it works: `ui/apps/mobile/tailnet` is Go around Tailscale's `tsnet`
(userspace: no VPN, no root), compiled with gomobile into an Android library.
It runs the node and an HTTP proxy on `127.0.0.1`. `TailnetPlugin.java`
starts it, opens the sign-in link, and points the WebView at that proxy for
private-network addresses only (`*.ts.net` and Tailscale's IP ranges,
through `ProxyController`). Logs are never uploaded (`ts_omit_logtail`).
The UI side is `lib/tailnet.ts` and `AnywhereSignIn.vue`.

## How it talks to the device

- **The build:** `npm run build:app` (`vite build --mode app`) writes
  `ui/apps/web/dist-app`. The files aren't gzipped, because Capacitor serves
  them as they are.
- **The device's address:** `@audiopi/api`'s `base.ts` holds it. The web
  UI's calls stay relative to the page. In the app they go to the device
  chosen on the first screen, which is kept in the WebView's storage. That
  covers the REST client's `baseUrl`, the WebSocket URL and `apiUrl()`. Any
  URL to the device built by hand (covers, a path the
  server returned) goes through `apiUrl()`. Settings → General (*This app*)
  and the connection banner switch to another device.
- **Origins:** the app's pages are at `http://localhost` on Android
  (`androidScheme: 'http'`, since an https page couldn't call the device's
  plain http) and at `capacitor://localhost` on iOS. `audiopid` accepts these
  origins, and only these: CORS on the REST API, and the WebSocket's origin
  check. See [the API's conventions](../api/README.md).
- **Android project edits:** `android:usesCleartextTraffic="true"` in the
  manifest, so the device can be reached over plain http. `@capacitor/app`
  handles the back button: it goes back in the WebView's history, then
  leaves the app.

## The app icon

The launcher icon is the web UI's (`ui/apps/web/public/favicon.svg`). On
Android 8 and later it's an adaptive icon: the dark background and the
bars as a vector (`res/drawable/ic_launcher_foreground.xml`), which also
gives the themed icon on Android 13. Android 7 uses PNGs, rendered from
`favicon.svg` by `scripts/app-icons.sh` with headless Chrome in Docker. If
`favicon.svg` changes, run that script and update the vector's bars to
match.

## Volume buttons

While the app is open, the phone's volume buttons change the AudioPi's
volume by 5, and a toast shows the new level instead of Android's volume
panel. While the phone plays the queue itself, the buttons are the
phone's own volume again.

`VolumeKeysPlugin.java` takes the keys (`MainActivity.dispatchKeyEvent`
hands them to it) only while the web UI has turned it on, and turns each
press into a `key` event for the web UI. The native side never talks to the
device: `useVolumeKeys` sends `player.volume` with a `delta` over the web
UI's own WebSocket, as the volume slider does.

## Player controls

The phone's own player controls follow what the AudioPi plays: the media
notification, the lock screen, the quick settings' player, and headset or
Bluetooth buttons. They show the track's title, artist, album, cover and
position, and offer play/pause, previous, next and seeking where the
current track allows them.

The WebView shows nothing for the browser's Media Session API, so
`MediaControlsPlugin.java` keeps a native media session and its
notification. It works like the volume buttons: `useMediaSession` sends it
what's playing on every `player.state`, and each control pressed comes back
as an `action` event that the web UI sends as a command (`player.play`,
`player.pause`, `player.next`, `player.previous`, `player.seek`). The web
UI also reads the cover and passes it over: on a device reached through
AudioPi Anywhere, only the WebView goes through the private network's
proxy.

### With the screen locked

With the screen locked or the app in the background, the volume buttons
still change the AudioPi's volume while it plays, and Android's volume
panel shows the AudioPi's level. When it's paused, or the phone plays the
queue itself, they're the phone's own volume.

The media session declares remote playback with the device's volume
(`setPlaybackToRemote` and a `VolumeProvider`), so Android sends it the
buttons, as it does for casting apps. Each press comes back to the web UI
as a `volumeUp` or `volumeDown` action. While the controls are shown, a
foreground service (`PlaybackService`, type `mediaPlayback`) keeps the app
running, because Android freezes background apps, and the WebView sending
the commands with them.

## Playing on the phone

*This phone* plays the queue on the phone ([Playback](../guide/playback.md#playing-on-your-phone)).
The device's player stays in charge: the phone is a second engine next to
MPD, told what to play over the engine socket
([WebSocket](../api/websocket.md#the-engine-socket)).

- `PhonePlayer.java` holds ExoPlayer (Media3) and its own OkHttp socket to
  the device, so it doesn't depend on the WebView. It's a main-thread
  singleton that `PhonePlayerPlugin` and `PlaybackService` share.
- The web UI only starts and stops it: `lib/phonePlayer.ts`, loaded by
  `usePhone` in the app only. Pause, play, seek and volume pressed on the
  phone go to ExoPlayer first, then to the device as usual.
- Each track is fetched from the device (`/api/v1/player/media/{token}`).
  The current and the next one are in ExoPlayer's playlist, so tracks join
  gaplessly.
- Tailnet addresses (`*.ts.net`, `100.64.0.0/10`) go through the tailnet
  node's loopback proxy. The WebView's proxy setting doesn't cover native
  code, so OkHttp has its own proxy selector.
- Audio focus pauses it for a call; unplugging headphones pauses it;
  `WAKE_MODE_NETWORK` keeps Wi-Fi up with the screen off.
- A dropped socket doesn't stop it: it plays on and connects again (1 s,
  doubling to 10 s). Swiping the app away closes the socket cleanly, so the
  device has the queue, paused.
- While it plays, the media session's volume is local, and the volume
  buttons are the phone's.
- Problems come to the web UI as `problem` events and show as one toast:
  an AudioPi too old for this (it stops), the device unreachable or the
  connection lost (it retries, and says when it's back), the queue moved
  elsewhere, or paused because it's out of audio while offline. A track
  the phone can't play gets the device's skip notification instead.

## Not done yet

- Playing on the phone has been built, not run on a phone yet.
- Crossfade and volume levelling on the phone; live HLS radio on the phone.
- The splash screen: Capacitor's placeholder for now.
- A signed release build, and iOS.
- The loopback proxy can be used by other apps on the phone, as with
  Tailscale's own app. It will be limited to the app's WebView.
