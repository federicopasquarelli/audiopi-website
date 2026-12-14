# Artist biographies

See each artist's biography on their page in your library, and their picture
in **Library → Artists**, from [TheAudioDB](https://www.theaudiodb.com), a
music database written by its users.

## Setting it up

1. Make an account on [theaudiodb.com](https://www.theaudiodb.com) and find
   your API key on your profile. TheAudioDB only allows its free test key for
   trying things out, so AudioPi needs a key of your own.
2. Open **Plugins** and install TheAudioDB.
3. In its settings, enter the key under **API key**. It's kept on the device
   only.

Until a key is entered, the plugin's card asks for one and nothing is looked
up. If TheAudioDB doesn't accept the key, the card says so.

::: tip What leaves the device
The names of your library's album artists are sent to theaudiodb.com by the
device. The pictures load from TheAudioDB's servers in your browser or the
phone app. Uninstall the plugin to stop looking artists up.
:::

## Where they show

- **An artist's page:** under the Play buttons, the artist's picture and
  biography, folded to a few lines. **Show more** opens the rest. The link
  under it goes to the artist's page on TheAudioDB.
- **Library → Artists:** the artist's picture in place of one of their album
  covers. Pictures appear as they're found, without reloading the page.

Artists TheAudioDB doesn't know, and artists it has no biography for, look
as they do without the plugin.

## Good to know

- Your artists are looked up in the background: right after you enter the
  key, and again after each library scan that finds new music. TheAudioDB
  allows 30 requests a minute, so a large library takes a while the first
  time (about 2 seconds per artist). An artist page you open is looked up
  at once.
- Each artist is looked up once. The answer is kept on the device, so
  biographies also show offline later. Artists are asked about again after
  90 days, or 30 days if TheAudioDB didn't have them.
- Biographies are in English, whatever language the app is in.
- Unknown artist and Various artists (untagged albums and compilations)
  aren't looked up.
- An artist is matched by name, ignoring case, accents, punctuation and a
  leading "The". An artist with the same name as someone better known may get
  the wrong biography.
- Pictures stay after you uninstall the plugin.
