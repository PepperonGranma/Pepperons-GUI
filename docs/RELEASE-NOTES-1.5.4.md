# Pepperon GUI 1.5.4

Pepperon now tells you when a newer version is out.

## New

- **Update notice.** At startup and every six hours, Pepperon checks GitHub for the
  newest Pepperon GUI release. When one is newer than yours, the Studio page says so.
  **Get the update** opens its release page; download the installer, close Pepperon,
  then run it. Nothing is downloaded or installed by itself. Dismiss the notice to hide
  it until the next release.

## Under the hood

- Every known vulnerability in the build tools is fixed, and `npm audit` reported none
  at release. The fixes are updates and overrides in build-only dependencies; the
  libraries inside the app are unchanged.
- Every change to the project is now packaged and checked on a clean Windows machine,
  not only release builds.

## Upgrade notes

Install over 1.5.0, 1.5.1, 1.5.2 or 1.5.3. Settings, profiles, the installed scrcpy
runtime and any phone settings waiting to be restored carry over. Close Pepperon before
you run the installer.

## Release notes

This is an unsigned Windows x64 build. Windows may show a publisher or SmartScreen
warning; verify the installer SHA-256 published with this release before running it.
Mirroring and device control stay local. GitHub requests check the latest official
scrcpy version and the latest Pepperon GUI release; downloading a runtime, installing
an update or opening an external link requires a user action.

## Windows installer

- File: `Pepperon GUI Setup 1.5.4.exe`
- Size: `122,860,616 bytes`
- SHA-256: `e18e8a8018e6c6b5a3e2042f926b6f6d690b9366e607f4235878067c05cf3149`
