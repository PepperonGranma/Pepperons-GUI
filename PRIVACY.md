# Privacy policy

Pepperon GUI runs on your computer. It has no account, cloud relay, analytics,
telemetry, crash reporting, or ads, and it does not collect personal data.

## What the app sends over the network

Two checks run on their own:

- **scrcpy release check.** At startup, and again after you install or choose a scrcpy
  runtime, the app asks GitHub's API for the latest official scrcpy release
  (`https://api.github.com/repos/Genymobile/scrcpy/releases/latest`).
- **Pepperon GUI release check.** At startup and every six hours while the app runs,
  it asks GitHub's API for the latest Pepperon GUI release
  (`https://api.github.com/repos/PepperonGranma/Pepperons-GUI/releases/latest`). It
  sends this request at most once an hour.

These requests contain no personal data, device data, settings, or identifiers. They
carry only a fixed `User-Agent: Scrcpy-Studio` header, without a version number. As with
any web request, GitHub sees your IP address and the time of the request; the
[GitHub General Privacy Statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement)
covers what GitHub does with that.

Everything else happens only when you ask for it:

- **Install scrcpy** and **Update scrcpy** download the official scrcpy release from
  GitHub.
- **Get the update** and the other external links open the page in your web browser.
- **Wireless ADB** connects to the devices you pair or select on your local network.

Mirroring, recording, and device commands run between this computer, ADB, scrcpy, and
your Android device. They do not go through any server.

There is no setting yet to turn off the two automatic checks. If you need them off,
block Pepperon GUI from reaching `api.github.com` in your firewall; the app keeps
working and simply shows no update notices.

## What stays on your computer

- Settings, profiles, and the scrcpy runtime the app installs are kept in
  `%APPDATA%\scrcpy-studio`.
- Recordings are saved to the file you choose.
- Uninstalling Pepperon GUI keeps that folder, so a reinstall keeps your settings.
  Delete the folder to remove them.

## Changes

Changes to this policy are listed in the
[history of this file](https://github.com/PepperonGranma/Pepperons-GUI/commits/main/PRIVACY.md).
