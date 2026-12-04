# Pepperon GUI 1.5.2

A fix release for auto-start and auto-reconnect. They now work with a single phone,
and react within seconds while Pepperon is in the background.

## Fixes

- **Auto-start and auto-reconnect with one phone.** A phone plugged in while no
  other phone was attached went unnoticed: auto-start did not start mirroring, and a
  session waiting to reconnect kept waiting. Both now work with a single phone.
- **No minute-long waits in the background.** While Pepperon's window was behind
  the mirror, minimized or in the tray, its device check slowed to about once a
  minute, so reconnects, auto-start and restoring phone settings could take up to a
  minute. The check now runs every 5 seconds in the background too.
- **A phone that drops off briefly reconnects.** If the phone came back before
  Pepperon noticed it had left, a session waiting to reconnect could wait forever.
  It now reconnects as soon as the phone is listed again.
- **Unplugging is not reported as an error.** With auto-reconnect off, unplugging
  the phone ends the session as Disconnected ("The selected Android device
  disconnected.") instead of "Scrcpy exited with code 2." Activity says whether
  mirroring ended or resumes when the phone is back.
- **An ended session stays ended.** Turning auto-reconnect on after a session has
  ended no longer restarts it when the phone returns.

## Under the hood

- The release workflow's package check runs on a clean runner again; it no longer
  needs Electron's lazily downloaded binaries.
- The hardening suite covers reconnecting from a device listing and sessions that
  ended when their phone left.

## Upgrade notes

Install over 1.5.0 or 1.5.1. Settings, profiles, the installed scrcpy runtime and
any phone settings waiting to be restored carry over.

## Release notes

This is an unsigned Windows x64 build. Windows may show a publisher or SmartScreen
warning; verify the installer SHA-256 published with this release before running it.
Mirroring and device control stay local. A GitHub request checks the latest official
scrcpy version; downloading a runtime or opening an external link requires a user
action.

## Windows installer

- File: `Pepperon GUI Setup 1.5.2.exe`
- Size: `122,859,411 bytes`
- SHA-256: `c7d7b84831d110536bdac386d87f0c260bf6a2446ef914a0b996c16d6575e780`
