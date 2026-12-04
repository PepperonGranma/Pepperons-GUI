# Pepperon GUI 1.5.1

A maintenance release: a newer Electron runtime and a round of fixes to sessions,
reconnects and the settings Pepperon changes on your phone.

## Fixes

- **Phone settings are put back.** Show touches and keep-awake changed through ADB
  are restored to the phone's own values when mirroring ends. If the phone was
  unplugged at that moment, Pepperon remembers the values, also across restarts,
  and restores them the next time that phone connects.
- **Physical screen off** now restarts scrcpy with `--turn-screen-off` instead of
  locking the phone through ADB. It requires device control.
- **Reconnects.**
  - Settings changed while waiting for a phone to return are kept for the
    reconnect, including settings turned off.
  - Turning auto-reconnect off during the wait ends the session.
  - The session button reads Cancel Reconnect while waiting.
  - Sessions started with `--select-usb`, `--select-tcpip` or `--tcpip` launch and
    reconnect again.
- **After a phone leaves with auto-reconnect off,** a newly connected phone is
  selected, auto-start works, and the runtime can be updated.
- **Device polling.** A single failed or slow `adb devices` check no longer ends a
  live session, and adb's daemon status lines are no longer listed as devices.
- **Typing never restarts a live session.** All-commands cards and the recording
  destination commit on a pause, Enter or leaving the field. A value typed just
  before Ctrl+1–9 is kept.
- **Fewer launch races.** Device inspection and one-shot commands such as
  `--list-apps` wait for a starting session, and the reverse. A late crash report
  can no longer overwrite a newer session.
- **Switching phones** no longer applies the previous phone's capabilities to the
  new one.
- Auto-start runs the same checks as a manual start. Wi-Fi and pairing addresses
  are trimmed. Retry and copy failures are logged. Toasts render above dialogs.

## Under the hood

- Electron 45.6.1 (Chromium 156), which includes the security fixes published for
  Electron 44.
- React 19.3, electron-builder 26.18 and updated build tooling.

## Upgrade notes

Install over 1.5.0. Settings, profiles and the installed scrcpy runtime carry over.
"Turn screen off on start" is now unavailable when device control is off, and
changing it restarts a running session.

## Release notes

This is an unsigned Windows x64 build. Windows may show a publisher or SmartScreen
warning; verify the installer SHA-256 published with this release before running it.
Mirroring and device control stay local. A GitHub request checks the latest official
scrcpy version; downloading a runtime or opening an external link requires a user
action.

## Windows installer

- File: `Pepperon GUI Setup 1.5.1.exe`
- Size: `122,858,612 bytes`
- SHA-256: `87c63b7a8e8309f0ea1d030eb4786170ad5d46b95f716c3621bf6ab64c2b5dc1`
