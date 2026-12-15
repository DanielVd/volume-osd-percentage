<p align="center">
  <img src="assets/icon.png" alt="Volume OSD Percentage icon" width="192">
</p>

<h1 align="center">Volume OSD Percentage</h1>

<p align="center">A minimal volume percentage indicator for the native GNOME Shell OSD.</p>

<p align="center">
  <img alt="Version 1.0.3" src="https://img.shields.io/badge/version-1.0.3-blue">
  <img alt="GNOME Shell 46–50" src="https://img.shields.io/badge/GNOME%20Shell-46--50-blue">
  <a href="LICENSE"><img alt="License GPL-2.0-or-later" src="https://img.shields.io/badge/license-GPL--2.0--or--later-green"></a>
</p>

The original icon, level bar, theme, position, animations and timeout are preserved. The OSD becomes wider only to accommodate the percentage.

## Preview

<p align="center">
  <img src="assets/screenshot.png" alt="Native GNOME volume OSD displaying 50%" width="321">
</p>

## Compatibility

- GNOME Shell 46–50.
- No additional runtime dependencies.

The extension uses an internal GNOME Shell method; compatibility with other major versions is not assumed.

## Installation

From the repository root, build and install the extension for the current user:

```sh
gnome-extensions pack --force --extra-source=LICENSE .
gnome-extensions install --force volume-osd-percentage@danielvedovato.it.shell-extension.zip
```

Log out and back in if GNOME Shell does not detect the new extension. Then enable it:

```sh
gnome-extensions enable volume-osd-percentage@danielvedovato.it
```

Press the volume keys to display the percentage. Muted output is displayed as 0%. Brightness and microphone OSDs are left unchanged.

## Uninstallation

```sh
gnome-extensions disable volume-osd-percentage@danielvedovato.it
gnome-extensions uninstall volume-osd-percentage@danielvedovato.it
```

Disabling the extension restores the original OSD.

## Testing

Run the automated tests with Node.js 22 or later:

```sh
node --experimental-vm-modules --test tests/extension.test.cjs
```

The tests use GNOME Shell API mocks. Validate the actual OSD and extension lifecycle in a supported GNOME Shell session as well.

## Contributing

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. Keep changes focused and follow the [GNOME Shell extension review guidelines](https://gjs.guide/extensions/review-guidelines/review-guidelines.html).

## License

[GPL-2.0-or-later](LICENSE).
