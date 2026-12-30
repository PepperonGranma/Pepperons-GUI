# Contributing to Pepperon GUI

Thanks for helping improve the control room.

## Before opening a pull request

1. Search existing issues and keep each change focused.
2. Use Node.js 22.12 or newer and install with `npm ci`.
3. Run `npm run build` and `npm test`.
4. Run the relevant UI, profile, lifecycle, or device suite described in
   [docs/RELEASING.md](docs/RELEASING.md).
5. Do not commit `node_modules/`, `dist/`, `release/`, `.cache/`, recordings,
   credentials, certificates, local paths, or user settings.

For command metadata, distinguish scrcpy parser rules from device capability and cite
the tagged upstream parser source. See
[docs/COMMAND-CONSTRAINTS.md](docs/COMMAND-CONSTRAINTS.md).

## Interface controls

The app draws every control itself. Use `Field`, `TextInput`, `Select`, `Switch`,
`Slider`, `Segmented`, `ColorField`, `Disclosure` and `ConfirmDialog` from `src/`, and
`data-tip` for a tooltip. `src/reset.css` is the only reset; it loads first, through
`src/all-styles.ts`. `test/own-controls.test.mjs`, part of `npm test`, fails when a
browser or Electron control, message box or hover style for touch screens comes back.
The file window, notifications and the window frame stay with Windows.

By submitting a contribution, you agree that it is licensed under this project's
[Apache License 2.0](LICENSE).
