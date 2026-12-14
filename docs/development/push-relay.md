# Push notifications and the relay

<Badge text="Tried on an Android phone" type="tip" />

The phone app gets AudioPi's notifications as push notifications, even
when it's closed. They go through Firebase Cloud Messaging, and Firebase
only takes a push from someone holding the project's service-account key.
An AudioPi can't hold that key, because its code and releases are public.
So the key lives in a small relay of our own, which every AudioPi calls.

```
AudioPi ──POST /v1/send──▶ relay (Render) ──FCM HTTP v1──▶ Firebase ──▶ the phone
```

## How a notification gets to a phone

1. **The app registers.** Once you allow notifications (Settings →
   Notifications, *This phone*), the app registers with Firebase and sends
   its token to the AudioPi it's connected to (`PUT /api/v1/phones/push`),
   with the phone's id, its name and the app's language. It does this at
   every start, again when Firebase replaces the token, and again when the
   language changes.
2. **The AudioPi writes it.** For each new notification (one whose kind is
   turned on), audiopid's `push.rs` writes the title and body in each
   phone's language. The system's texts are the web UI's own
   (`ui/apps/web/src/i18n/notification/<lang>.json`, compiled into
   audiopid); a plugin's come from its manifest's `note.<key>.title` and
   `.body`.
3. **The relay passes it on.** audiopid sends up to 8 messages, one per
   phone, to the relay's `POST /v1/send`. The relay sends each one to
   Firebase and answers how each went.
4. **The phone shows it** while the app isn't in front (in front, the
   in-app toast shows it), on the *Notifications* channel. Tapping it opens
   the app at the notification's page and marks it read on the device.

A token Firebase no longer takes (the app was uninstalled, or its data
cleared) comes back as `unregistered`, and the AudioPi drops it.

## The relay

`relay/` in the AudioPi repository: Node 24 and TypeScript, with no
runtime dependencies. Node runs the `.ts` files as they are (type
stripping), so there's no build step; `tsc` only checks types.

```
relay/
├─ src/main.ts      reads the environment, starts the server
├─ src/server.ts    the routes, body size and rate limits
├─ src/messages.ts  what a request may contain
├─ src/fcm.ts       Firebase: the OAuth token (a JWT signed with node:crypto) and messages:send
├─ src/limits.ts    the rate limiter
└─ test/            node:test, with a fake Firebase
```

```sh
AUDIOPI_NPM_DIR=relay scripts/npm.sh ci
AUDIOPI_NPM_DIR=relay scripts/npm.sh run check   # typecheck and tests
```

CI runs the same check (the `relay` job).

### Its API

`POST /v1/send`, with `Content-Type: application/json`:

```json
{
  "messages": [
    { "token": "…", "title": "Queue finished", "body": "Tracks in the queue: 12", "link": "/queue", "id": "42" }
  ]
}
```

| Field | |
|---|---|
| `messages` | 1 to 8 messages, one per phone |
| `token` | The phone's Firebase token: printable ASCII without spaces, at most 4096 characters |
| `title`, `body` | The text, already in the phone's language. Cut to 200 and 1000 characters, control characters dropped |
| `link` | Optional: a path of the app (`/queue`), opened when the notification is tapped |
| `id` | Optional: the notification's id on the device (digits), marked read when the notification is tapped |

It answers `{"results": [...]}`, one per message in the same order:
`sent`, `unregistered` (a dead token), `failed` or `rate_limited`. Errors
are `{"error": {"code", "message"}}`: `400 bad_request`, `413 too_large`
(over 16 KiB), `415 unsupported_media`, `429 rate_limited` (with
`Retry-After`), `503 not_configured` (no key).

`GET /healthz` answers `{"ok": true}`.

### Its protection

The relay has no secret: anything in an AudioPi release would be public.
Instead it only sends to tokens of AudioPi's own Firebase app, which only
the phones and their AudioPis know, and it limits everything:

- A request is at most 16 KiB and 8 messages, each strictly checked; a
  link can only be a path of the app.
- An address gets 30 requests at once, then one every 2 seconds.
- A token gets 20 messages at once, then one every 3 minutes; past that its
  message is `rate_limited` and the others in the request still go.
- It logs how many messages went and how, never a token or a text.

The limits are kept in memory, so a restart resets them.

## Deploying it on Render

`render.yaml` at the repository's root is a Render Blueprint for it: a
free web service named `audiopi-push`, from `relay/`, started with `node
src/main.ts`, deployed again only when `relay/` changes.

1. In Firebase's console: Project settings → Service accounts →
   **Generate new private key**. This JSON file is the secret: never commit
   it, and keep it out of chats and logs.
2. In Render: New → Blueprint, pick the repository. Render asks for
   `FIREBASE_SERVICE_ACCOUNT`: paste the whole JSON file's content.
3. When it's live, open `https://<service>.onrender.com/healthz`.
4. If the address isn't `https://audiopi-push.onrender.com`, put it in
   `push::DEFAULT_RELAY` (`core/crates/audiopid/src/push.rs`).

An AudioPi takes another relay from `--push-relay` or
`AUDIOPI_PUSH_RELAY`; an empty value turns push notifications off.

::: warning Render's free plan sleeps
A free web service stops after 15 minutes without requests, and the next
one wakes it, which takes about a minute. audiopid waits up to 90 seconds
for the relay, so the first push after a quiet spell arrives late but
arrives.
:::

## Not done yet

- A phone that moves to another AudioPi keeps getting the first one's
  pushes; it should drop its token there.
- With several AudioPis, a tapped push opens the one the app is using.
