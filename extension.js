// SPDX-License-Identifier: GPL-2.0-or-later
// Generated with AI for personal use.
// Do NOT upload to extensions.gnome.org (EGO) unless you understand JavaScript
// and can maintain this code.

import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import St from 'gi://St';

import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import {OsdWindowManager} from 'resource:///org/gnome/shell/ui/osdWindow.js';

const OUTPUT_ICONS = new Set([
    'audio-volume-muted-symbolic',
    'audio-volume-low-symbolic',
    'audio-volume-medium-symbolic',
    'audio-volume-high-symbolic',
    'audio-volume-overamplified-symbolic',
]);

function getPercentage(icon, level) {
    if (!(icon instanceof Gio.ThemedIcon) || !Number.isFinite(level))
        return null;

    const names = icon.get_names();
    if (!names.some(name => OUTPUT_ICONS.has(name)))
        return null;

    const muted = names.includes('audio-volume-muted-symbolic');
    return muted ? '0%' : `${Math.round(level * 100)}%`;
}

export default class VolumeOsdPercentageExtension extends Extension {
    enable() {
        this._labels = new Map();
        this._injectionManager = new InjectionManager();

        const extension = this;
        this._injectionManager.overrideMethod(
            OsdWindowManager.prototype, '_showOsdWindow', original => {
                return function (monitorIndex, icon, label, level, maxLevel) {
                    const window = this._osdWindows[monitorIndex];
                    extension._updateLabel(window, getPercentage(icon, level));
                    return original.call(this, monitorIndex, icon, label, level, maxLevel);
                };
            });
    }

    _updateLabel(window, percentage) {
        let entry = this._labels.get(window);

        if (percentage === null) {
            entry?.label.hide();
            return;
        }

        if (!entry) {
            const label = new St.Label({
                y_align: Clutter.ActorAlign.CENTER,
            });
            window._hbox.add_child(label);

            const destroyId = window.connect('destroy', () => {
                this._labels.delete(window);
            });
            entry = {label, destroyId};
            this._labels.set(window, entry);
        }

        entry.label.text = percentage;
        entry.label.show();
    }

    disable() {
        this._injectionManager.clear();
        this._injectionManager = null;

        for (const [window, {label, destroyId}] of this._labels) {
            window.disconnect(destroyId);
            label.destroy();
        }
        this._labels.clear();
        this._labels = null;
    }
}
