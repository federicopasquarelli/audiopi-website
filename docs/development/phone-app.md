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
3. Press **Run**. The app opens on its address screen, which lists the
   AudioPis it finds on the phone's network.
4. Pick one, or press **Enter an address** and type the AudioPi's: the Pi's
   IP (`192.168.1.20`), or `http://<this PC's IP>:7680` to use the [dev stack](./dev-stack.md)
   (`./dev.sh run`) from the phone on the same Wi-Fi. The dev stack isn't
   listed: it runs in Docker, without avahi-daemon.

After a UI change, run `./dev.sh app` again and press **Run**. To debug
the WebView, open `chrome://inspect` in Chrome on the PC while the app is
running (debug builds only).

Push notifications use Firebase Cloud Messaging: put the Firebase
project's `google-services.json` in `ui/apps/mobile/android/app/` (from the
Firebase console, for the package `io.github.federicopasquarelli.audiopi`).
Without it the app still builds, with push off and a Gradle warning. How
pushes get from an AudioPi to the phone, and the relay that sends them:
[Push notifications](./push-relay.md).

`.local` names don't always resolve on Android. Use the IP address if
`audiopi.local` doesn't connect. A device picked from the list is tried at
its `.local` name first, then at the address the phone found.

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
   (`http://<name>.<network>.ts.net`, ending in `:7680` for AudioPi on a
   computer) works at home and away. **Enter an address** still offers the
   last address you typed, so going back to the Pi's home address doesn't
   mean typing it again.

The phone stays signed in: the node starts with the app. **Sign out** on the
address screen (*Change device*, in the device menu next to the bell) removes the phone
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
  server returned) goes through `apiUrl()`. *Change device* (the device menu next to the bell, phone app only) and the connection banner switch to another device.
- **The AudioPis on the network:** every AudioPi announces the mDNS service
  `_audiopi._tcp` ([Finding AudioPis](../api/rest/system.md#finding-audiopis-on-the-network)).
  `LocalDevicesPlugin.java` browses for it with Android's `NsdManager`
  while the address screen is open, resolves each one (one at a time) and
  sends it to `lib/localDevices.ts`; `LocalDevices.vue` asks each one
  `GET /api/v1/system` and lists those that answer. A browser can't do
  this, so only the app lists them.
- **Origins:** the app's pages are at `http://localhost` on Android
  (`androidScheme: 'http'`, since an https page couldn't call the device's
  plain http) and at `capacitor://localhost` on iOS. `audiopid` accepts these
  origins, and only these: CORS on the REST API, and the WebSocket's origin
  check. See [the API's conventions](../api/index.md).
- **Android project edits:** `android:usesCleartextTraffic="true"` in the
  manifest, so the device can be reached over plain http. `@capacitor/app`
  handles the back button: it goes back in the WebView's history, then
  leaves the app.
- **Phone links:** an intent filter with `android:autoVerify` takes the
  relay's `https://audiopi-push.onrender.com/open/…` links (a desktop's QR
  code), verified against the relay's `assetlinks.json`
  ([the relay](./push-relay.md#phone-links)). `lib/openLink.ts` reads the
  address in the link's fragment (`App.getLaunchUrl()`, and
  `appUrlOpen` while the app runs) and connects to it, only for home
  network addresses. To check verification on a phone:
  `adb shell pm get-app-links io.github.federicopasquarelli.audiopi`.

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
panel. While the phone plays on itself, the buttons are the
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
notification. It's native from end to end, because Android pauses the
WebView when the app has been in the background for a minute or two:
`DeviceLink.java` keeps the controls' own WebSocket to the device,
subscribed to the player in view (the device's, or this phone's while it
plays the queue). The title, artist, cover, position and buttons come from
its `player.state` events, the cover is fetched natively, and each control
pressed is sent from there as a command (`player.play`, `player.pause`,
`player.next`, `player.previous`, `player.seek`). The web UI only tells it
the device's address and the buttons' labels in its language
(`useMediaSession`, `lib/mediaControls.ts`).

### With the screen locked

With the screen locked or the app in the background, the volume buttons
still change the AudioPi's volume while it plays, and Android's volume
panel shows the AudioPi's level. When it's paused, or the phone plays on
itself, they're the phone's own volume.

The media session declares remote playback with the device's volume
(`setPlaybackToRemote` and a `VolumeProvider`), so Android sends it the
buttons, as it does for casting apps. Each press is sent as
`player.volume` with a step of 5. While the controls are shown, a
foreground service (`PlaybackService`, type `mediaPlayback`) keeps the app
running, because Android freezes background apps and cuts their network.
Android stops that service by itself after a long pause; a control pressed
then wakes the app, which starts it again before the command goes out.

## Playing on the phone

*This phone* plays on the phone ([Playback](../guide/playback.md#playing-on-your-phone)).
The device keeps a player for each phone, next to its own: the phone's own
queue, play order, position, modes and volume, saved on the device. That
player stays in charge and tells the phone what to play over the engine
socket ([WebSocket](../api/websocket.md#the-engine-socket)); the phone is
its engine, as `ap-engine` is the device player's.

- **The phone's id** (`phone_id`, a random id `PhonePlayer.java` makes once
  and keeps in the app's preferences) names its player on the device. It's
  the key to that player, so the API never shows it. The web UI gets it
  from `phoneId()` in `lib/phonePlayer.ts`, as `usePhone().id`.
- **The player in view:** `usePlayer` controls one player at a time
  (`target`): the phone's own while it plays on itself (the app remembers
  that, so it reopens on it), else the device's. It subscribes to that
  player's topics, `player:<id>` and `queue:<id>` or `player` and `queue`,
  and adds `player` to every command it sends
  ([Commands](../api/commands.md)). Now playing says *On this phone*
  meanwhile.
- **Play on** (`OutputPicker.vue`) lists the device, by its name, and
  *This phone*, never other phones. *This phone* starts `PhonePlayer`,
  whose `hello` with `take` makes the device send its queue to the phone's
  player. The device sends `player.transfer` with `to: "device"` and the
  phone's id as `player` first, so the music doesn't stop meanwhile, then
  stops `PhonePlayer`. See
  [Sending the queue](../api/rest/player.md#sending-the-queue).
- **Settings → Audio → Phones** (`PhonesCard.vue`) lists the phones by a
  handle the device makes (`GET /phones`, the `phones` topic) and forgets
  one (`phone.forget`).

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
  phone's player on the device pauses where it was.
- While it plays, the media session's volume is local, and the volume
  buttons are the phone's.
- Problems come to the web UI as `problem` events and show as one toast:
  an AudioPi too old for this (it stops), the device unreachable or the
  connection lost (it retries, and says when it's back), released (another
  socket of the same phone took over, or the phone was forgotten), or
  paused because it's out of audio while offline. A track the phone can't
  play is a toast too (`player.skipped` on its own player's topic): the
  device's notifications are about the device's player only.

## Not done yet

- Playing on the phone has been built, not run on a phone yet, nor two
  phones on one device.
- A ninth phone is refused by the device (the engine socket closed with
  `too_many_phones`), but the app reads that as the device being
  unreachable and keeps retrying.
- Lyrics and the cover's colours follow the device's player only, and a
  phone's own player has no notifications.
- Crossfade and volume levelling on the phone; live HLS radio on the phone.
- A signed release build, and iOS.
- The loopback proxy can be used by other apps on the phone, as with
  Tailscale's own app. It will be limited to the app's WebView.
