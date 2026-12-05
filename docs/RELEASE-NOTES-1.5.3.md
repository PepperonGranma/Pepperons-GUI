# Pepperon GUI 1.5.3

A fix release: a start that fails stays stopped instead of coming back on its own.

## Fixes

- **A failed start stays stopped.** When starting mirroring failed before scrcpy
  ran, for example because no phone was found, Pepperon showed the error but still
  treated the session as running. Changing a setting then tried the start again,
  and plugging the phone back in started mirroring by itself. A failed start now
  ends the session, the same way scrcpy quitting with an error does, and puts back
  any phone settings Pepperon had changed.

## Under the hood

- The choices Pepperon makes from each device listing (which phone to select,
  which phones arrived or left, and when auto-start begins mirroring) moved into
  their own module with unit tests. Behaviour is unchanged.
- The device tests run the app on a throwaway profile (`npm run test:e2e`), so they
  never change your own settings, profiles or phone settings. The new
  `PEPPERON_PROFILE_DIR` variable starts the app on another profile folder; normal
  launches are unchanged.
- The hardening suite checks that after a failed start, neither a settings change
  nor a phone reported gone brings the session back.

## Upgrade notes

Install over 1.5.0, 1.5.1 or 1.5.2. Settings, profiles, the installed scrcpy runtime
and any phone settings waiting to be restored carry over.

## Release notes

This is an unsigned Windows x64 build. Windows may show a publisher or SmartScreen
warning; verify the installer SHA-256 published with this release before running it.
Mirroring and device control stay local. A GitHub request checks the latest official
scrcpy version; downloading a runtime or opening an external link requires a user
action.

## Windows installer

- File: `Pepperon GUI Setup 1.5.3.exe`
- Size: `122,859,618 bytes`
- SHA-256: `5adcc5cfd26c37117a0afe142a883d2520d94f3a97081bdf456839928c9e6018`
