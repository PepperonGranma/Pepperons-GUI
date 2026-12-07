# Windows releases

Pepperon GUI keeps its existing `studio.scrcpy.desktop` app ID and
`scrcpy-studio` user-data/local-storage identifiers. Do not rename these during
branding or packaging changes: they preserve installed upgrades and saved profiles.

## Reproducible build

Use Node.js 22.12+ (Node 26 is used for release validation), then:

```powershell
npm ci
npm run build
npm test
npm run test:installer-shell
npm run dist
npm run test:installer-package
```

Electron and electron-builder are pinned in `package.json` and the lockfile.
The release target is Windows x64 NSIS. Keep the old release outside the output
directory, or remove only the validated generated `release` directory, before
creating final artifacts. Never clear the user's AppData to test an upgrade.

### Dependency overrides

`overrides` in `package.json` force patched releases of build-tool dependencies that
electron-builder 26.18 still pins to vulnerable versions, so `npm audit` reports none.
They change only the build tools. The packaged app's code is unchanged; electron-builder
keeps the `overrides` block in the app's copy of `package.json`, where nothing reads it.

- `tar` 8: electron-builder creates and extracts archives with it, and the calls it
  makes work the same. node-gyp also uses tar, in a way tar 8 no longer supports, but
  node-gyp runs only to rebuild native modules and the app has none. Before adding a
  native module, drop this override or update electron-builder.
- `minimatch` 11 for electron-builder's own file matching. It matches the same files as
  version 10 for this project's patterns.
- `@electron/universal` 3, `@electron/asar` 4, and `glob` 15 under `rimraf` 2: used only
  for macOS universal builds and Squirrel installers, which this project does not make.

Remove each override once electron-builder depends on the patched version itself, and
check that `npm audit` still reports no vulnerabilities. electron-builder 27, in alpha
in December 2026, already depends on tar 8, minimatch 11, `@electron/asar` 4 and
`@electron/universal` 3; moving to it once it is stable should retire those overrides.

`build/icon.ico` and `build/icon.png` are exports of the project mark,
`src/assets/pepperon.webp`, scaled to fit and otherwise unchanged. The same file is
the in-app mascot. Regenerate the icons with `npm run build:icons` after an
intentional change to that drawing. The icon exporter
uses an isolated `.cache/icon-export` profile, never the user's GUI data. Only
the ICO is copied to packaged runtime resources; exporter source and PNG stay out.

CI runs the same build, tests, packaging and package checks on every push to `main`
and on pull requests; it keeps no installer. Pushing a `v<version>` tag also runs
`.github/workflows/release.yml`, which repeats these steps on a clean Windows runner
and attaches the installer and its SHA-256 to a **draft** release. Publish the draft
only after the suites below pass against it. If a release for that tag already exists
— the maintainer published the locally built and tested installer — the workflow only
repeats the build as a check and uploads nothing.

## Smoke and regression tests

The device tests change saved settings, profiles and phone settings while they run,
so they run only against the app on a **throwaway profile**, never your own:

```powershell
npm test
npm run test:e2e
```

`test:e2e` copies the scrcpy runtime from your profile into a temporary one and starts
the app there (`PEPPERON_PROFILE_DIR`). It then runs every device suite in turn
(`commands`, `constraint-ui`, `ui`, `guide`, `device`, `hardening`, `startup`), closes
the app normally, and deletes the profile. Your own settings are only read, for the
runtime copy. Name suites to run only those: `npm run test:e2e -- hardening device`.

- The app tested is `release/win-unpacked` by default. Pass `--exe=PATH`, or set
  `PEPPERON_TEST_EXE`, for an installed copy. It must support `PEPPERON_PROFILE_DIR`
  (1.5.3 or later). The launcher stops before changing anything if the app opened
  your own profile instead.
- `--port=N` sets the debug port (default 9333).
- Each suite checks for the launcher's mark and refuses any other profile. Each one also
  verifies that it put the profile's settings back. The hardening suite does the same
  for the phone's settings.
- The test window keeps full speed when covered or minimized.
- Close your own Pepperon GUI first: the suites count every scrcpy process.
- `SCRCPY_TEST_SERIAL` optionally selects the phone for the `device` suite.

To run one suite, or the release probes below, start the app on a test profile and
leave it open with `npm run test:e2e -- --open`. Then set `SCRCPY_STUDIO_DEBUG_URL` to
the URL it prints and run, for example, `npm run test:hardening`. Pass
`--profile=DIR` to keep the profile, so the app restarts on it between stages.

The `startup` suite checks the first loader frames and repeated launches. It also checks
that settings are kept and that the existing minimized window is restored.
`node scripts/e2e-startup.cjs --unit-only` checks the main-process lifecycle without
launching an app.

`scripts/e2e-profile-relaunch.cjs stage|verify` requires a complete app restart
between stages. `scripts/e2e-release-shutdown.cjs` covers `security`, `offline`,
`idle`, `mirroring`, `applying`, `recording`, `persist-stage`, and `persist-verify`.
It closes the app; relaunch for each mode. Recording mode creates and removes its own
temporary recording directory. Set `PEPPERON_RELEASE_RECORDING` only to intentionally
retain a capture at a new path for manual inspection. Persistence probes restore the original settings.
Keep shared ADB running and do not substitute logical disconnect tests for a physical
USB-unplug test. Never distribute shortcuts with remote-debugging flags.

Run `node scripts/verify-package.cjs` after packaging to check ASAR contents, source
matching, all embedded icon groups, metadata, sizes, SHA-256 hashes, and the complete
legal-notice set. It verifies the project `LICENSE`, `THIRD_PARTY_NOTICES.md`, reviewed
bundled-library licenses, and Electron/Chromium runtime notices in `win-unpacked`.
Additional EXE path arguments verify the installed app and uninstaller with the same checks.

The packaging hook copies only the pinned, hash-checked Nsis7z plug-in into a
project-local generated resource directory. It leaves out electron-builder's
SpiderBanner progress dialog, which has no open-source license, so the installer
shows the standard NSIS progress page. It adapts the pinned
electron-builder templates so shortcut AppUserModelID, unpin, and Jump List cleanup
use NSIS System calls to documented Windows COM interfaces. It also replaces the
offline installer's utility calls with standard NSIS FileFunc/ExecShell operations
and disables the unused elevation helper. Run `npm run test:installer-shell` to
exercise the exact COM macros against a private Unicode shortcut. The deep package
verifier opens the outer NSIS archive, nested uninstaller, application payload, and
corresponding-source ZIP; it checks the exact plug-in hashes and rejects any copy or
reference to the removed shortcut helper.

## Unsigned and trusted signing

The checked-in build intentionally uses `win.signExecutable: false`. Unlike the
old `signAndEditExecutable: false` workaround, this preserves executable resource
editing, including the app icon, product name, author, and version. It does not
claim a trusted publisher or suppress Windows warnings.

For a trusted release, obtain a legitimate Windows code-signing identity first:

- Use a CA-issued Authenticode certificate with its private key available through
  the provider's supported hardware token/HSM or certificate store. In builder 26,
  enable `win.signExecutable`, set `win.signtoolOptions.certificateSubjectName`
  or `certificateSha1` to select that identity, and configure its supported signing
  integration and RFC 3161 timestamp service. If the provider legitimately supports
  a PFX/P12, use secret `WIN_CSC_LINK` and `WIN_CSC_KEY_PASSWORD` environment values;
  never commit the certificate, private key, or password.
- Alternatively, use an approved Azure Trusted Signing account/certificate profile
  and `win.azureSignOptions` (endpoint, account name, profile, publisher). Supply
  Entra authentication through protected CI credentials with signing permission.
- Enable `forceCodeSigning: true` in that signing environment so a missing identity
  fails the build. Verify Authenticode signatures and timestamps on both application
  and installer, then retest install/upgrade/uninstall. Do not create a self-signed
  production certificate. Signing does not guarantee immediate SmartScreen reputation.

### SignPath Foundation

The project is applying to [SignPath Foundation](https://signpath.org) for free code
signing. Its [terms](https://signpath.org/terms) ask for the following, before and
after approval:

- Keep the README's **Code signing policy** section and `PRIVACY.md` accurate. Update
  `PRIVACY.md` before adding any network request.
- Every release page links to the code signing policy: end each
  `docs/RELEASE-NOTES-<version>.md` with
  `[Code signing policy](https://github.com/PepperonGranma/Pepperons-GUI#code-signing-policy)`.
- Everyone with write access or a SignPath account uses two-factor sign-in on both.
- Sign only what this repository's source builds, and add no closed-source component to
  the installer.

After approval, signing moves into `release.yml`: GitHub Actions builds the app,
SignPath signs the app executable, electron-builder packs the installer from that
signed app, and SignPath signs the installer. Each signing request waits for the
approver. The draft release then carries the CI-built installer, which replaces the
locally built one as the published file; the device and lifecycle suites run against
the downloaded draft. Then change the README's **Status** line.

Configuration above is for the pinned builder **26.x** schema, not the redesigned
27.x prerelease schema. References: [builder 26 Windows options](https://github.com/electron-userland/electron-builder/blob/electron-builder%4026.18.0/packages/app-builder-lib/src/options/winOptions.ts),
[Electron migration notes](https://www.electronjs.org/docs/latest/breaking-changes).
