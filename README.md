# Volume OSD Percentage

<img src="assets/icon.png" alt="Volume OSD Percentage icon" width="128">

A minimal GNOME Shell extension that adds the output volume percentage to the right of the native on-screen display (OSD) level bar.

The original icon, level bar, theme, position, animations and timeout are preserved. The OSD becomes wider only to accommodate the percentage.

## Preview

![Native GNOME volume OSD displaying 50%](assets/screenshot.png)

## Compatibility

- GNOME Shell 46 (Ubuntu 24.04).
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

The tests use GNOME Shell API mocks. Validate the actual OSD and extension lifecycle in a GNOME Shell 46 session as well.

## Contributing

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. Keep changes focused and follow the [GNOME Shell extension review guidelines](https://gjs.guide/extensions/review-guidelines/review-guidelines.html).

## License

[GPL-2.0-or-later](LICENSE).
