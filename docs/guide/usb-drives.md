# USB drives

Plug a USB drive in and AudioPi mounts it at `/media/<label>`. Pick a
folder on it as a library folder in **Settings → Library → Music library**.

::: warning Not tried on a Pi yet
USB mounting and the SMB share are in place in `os/` but haven't been tried
on a real device yet.
:::

## Mounting

AudioPi mounts ext4, exFAT, FAT32 and NTFS (the kernel's `ntfs3`). The
folder is named after the drive's label, or its USB vendor and model, or its
UUID. Drives are mounted `nosuid,nodev,noexec,noatime`, and FAT, exFAT and
NTFS drives are owned by the service user.

An NTFS drive unplugged from Windows without ejecting is marked dirty.
AudioPi clears the flag with `ntfsfix -d` and mounts the drive again, and
falls back to read-only only if that fails too.

Unplugging a drive unmounts it. Its tracks stay in the library as offline,
and a queue waiting on them plays once the drive is back.

At boot, a big drive can take a few seconds to be checked and mounted after
AudioPi starts. A queue set to resume waits for it (up to 2 minutes) instead
of skipping its tracks.

## Sharing over the network (SMB)

With the Network shares plugin installed (Settings → Plugins), each
drive is also shared over SMB under its folder's name, read-write, so you
can copy music onto it from a computer. Look for AudioPi in your file
manager's network section, or connect to `smb://audiopi.local/<label>`
(`\\audiopi.local\<label>` on Windows).

The plugin's card sets who can open the shares: one user name and password
for every shared folder, or open access with no sign-in (recent Windows
versions refuse that). It also shares folders you pick, `INTERNAL` (on the
memory card) by default, and *Every USB drive* can be turned off.

Each drive is its own share, so the computer sees the drive's real free
space.

## Not yet

The drive's state in the app (offline folders, a rescan when it's plugged
in), drives in the setup wizard, and an on/off setting for the share.
