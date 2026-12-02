# YouTube

With the YouTube plugin, AudioPi shows up in the Cast menu of the YouTube
and YouTube Music apps, the way a smart TV does, and plays the sound of what
you cast. It speaks YouTube's own TV protocol, not Google Cast.

::: warning Prototype
Casting from the YouTube app has played on a Pi 5. Since its audio moved to
AudioPi's own player it hasn't been tried from a phone again, and casting
from YouTube Music hasn't been tried at all.
:::

## Set it up

Open **Plugins** and install YouTube. Then, on a phone on the same network,
open the YouTube or YouTube Music app, tap **Cast** and pick AudioPi.

If AudioPi isn't listed, link it with a code instead: the plugin's card
shows one (renewed every 5 minutes). In the YouTube app's settings, choose
**Watch on TV → Link with TV code** and enter it.

The name in the Cast menu is the device's name, unless you set **Name in
YouTube** in the plugin's settings.

## Using it

AudioPi plays the audio only, and shows the video's title, channel and
thumbnail. For a song, the channel is the artist ("Artist - Topic" without
" - Topic").

Play, pause, seek, next, previous and the volume work from the app and from
AudioPi; next and previous move along the phone's playlist. The volume is
shared both ways: the level set on the phone is AudioPi's, and AudioPi's
goes back to the phone. One app casts at a time: casting from the other app
ends the first one's cast.

Like the other receivers, YouTube takes the output when it starts, and
AudioPi's queue pauses and is kept. Playing anything from AudioPi takes the
output back.

## How the audio is fetched

AudioPi asks YouTube for each video's audio itself, in Rust, with no
yt-dlp, Python or JavaScript runtime on the device. It picks the original
audio track before dubbed ones, Opus before AAC, and the highest bitrate.
YouTube's servers send a whole file barely faster than it plays, so
AudioPi's [stream proxy](../concepts/stream-proxy.md) fetches it in byte
ranges instead.

## Not yet

Videos YouTube serves only to its own players (age-restricted ones, "made
for kids", scrambled streams), playing on past the end of the phone's
playlist, live streams, and a Disconnect button on the card.

::: tip Unofficial
YouTube publishes no API for this. The plugin uses the same undocumented
protocol as YouTube's TV apps, so YouTube may change or block it at any
time.
:::
