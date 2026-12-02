# Soulseek

The Soulseek plugin is a Soulseek client on the device: search other users'
shared music, download files and whole folders, share your own folders,
browse users and send private messages, all from the web app.

::: warning Using it legally
Soulseek is a peer-to-peer network: you download from other users'
computers, and other users can download what you share. AudioPi doesn't
check what you search for, download or share. Downloading or sharing music
you don't have the rights to is against the law in many countries. Install
asks you to accept this before it starts, every time.
:::

## Set it up

1. Open **Plugins**, install Soulseek and accept its disclaimer.
2. Open its page (on a phone, from the Library page; on a computer, from
   the sidebar) and sign in with your Soulseek account. The account is
   saved only once the Soulseek server has accepted it.

::: tip New to Soulseek?
Signing in with a user name the server doesn't know registers it as a new
account with that password.
:::

## Its pages

| Page | What's there |
|---|---|
| Search | Search every user's shares; results come in for the time set in **Search length** (20 s by default). Download a file or a whole folder |
| Transfers | Downloads and uploads, with their progress |
| Browse | One user's shared folders |
| Chat | Private messages with a user |

Notifications for finished or failed downloads, finished folders, new
messages, uploads and the connection appear in the app's bell. Pick which
in **Settings → Notifications**.

## Settings

| Setting | |
|---|---|
| Download folder | Where finished downloads go, each in its own folder. Left empty, the plugin's own folder, deleted when the plugin is uninstalled. Choose a library folder to have them in the library after its next scan |
| Folder for unfinished downloads | Where files are kept while they download (default: the plugin's own folder) |
| Shared folders | Folders other users can search and download from. Many users only answer people who share something |
| Uploads at once | How many users can download from you at the same time (default 2); the others wait in your queue |
| Limit transfer speed | Download and upload limits, so Soulseek doesn't use all of the network |
| Disconnect when idle | Sign out after a while with no transfers and no use of its pages (default: never) |
| Port | The TCP port other users connect to (default 7701). Forward it to the device on your router for faster, more reliable transfers |
| Distributed network | Also receive other users' searches through the network's tree, so your shares are found more often (on by default) |

Uninstalling the plugin deletes its folder, with the account and any
downloads kept there.

## Not yet

Sending finished downloads to an import step, wishlists, and chat rooms.
The plugin hasn't been run on a Pi yet.
