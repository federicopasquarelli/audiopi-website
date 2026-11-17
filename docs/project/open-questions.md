# Open questions and risks

Undecided things are listed here, not guessed.

| Item | Status / plan |
|---|---|
| **Soloist builds** | Settled: the device downloads them (they may not be redistributed), newer builds noticed by ETag / Last-Modified. Open: there are no published checksums or signatures, and the exact build date is only in Soloist's own log |
| **Soloist runtime dependencies** | Run `ldd` on the binary; needed before any move to Buildroot |
| **One image vs per-board images** | Decided when the image build exists |
| **Plugin install scripts vs a read-only system** | Install scripts run as root and install packages: fine on a dev Pi's writable root, not on the image's read-only A/B root. Options: packages baked into the image with scripts that only configure, a writable overlay for `/usr` (breaks rollback), or plugins bringing their own files under `/data` |
| **AirPlay 2** | Trixie's shairport-sync has none. When and how: trixie-backports, a rebuild of forky's packages, or an in-process Rust receiver once one matures |
| **SoundCloud access** | Settled: the web API soundcloud.com uses. Risk: SoundCloud may change or refuse it at any time |
| **Bandcamp access** | Settled for streaming and search: the APIs bandcamp.com and Bandcamp's app use, in a plugin. Risk: Bandcamp may change them at any time; purchases (signing in, downloads) are the dependable part, not built yet |
| **TIDAL / Qobuz** | Both gate playback behind partner SDKs. Apply early; UPnP/OpenHome covers them meanwhile |
| **Network shares' cost** | The Network shares plugin runs Samba's smbd while it's on: its idle RAM against the Zero 2 W budget isn't measured yet; ksmbd (in the kernel) is the lighter option if the Raspberry Pi kernel has it |
| **Wi-Fi + Bluetooth on a shared radio** (Zero 2 W, 3B+) | Measure; document limits |
| **Two SQLite drivers** (slsk-web's sqlx and AudioPi's rusqlite) | Measure the binary size; unify later if it matters |
| **`rpi-image-gen` config details** | Field names follow its docs but are unverified; check with `rpi-image-gen metadata --lint` |
| **Live-input latency** | Measure capture → output per board, for TV lip-sync |
| **CD drive power** | Bus-powered drives may brown out on the Zero 2 W / 3B+ |
