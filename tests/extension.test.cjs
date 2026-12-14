// SPDX-License-Identifier: GPL-2.0-or-later

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');

class ThemedIcon {
    constructor(...names) {
        this.names = names;
    }

    get_names() {
        return this.names;
    }
}

class Label {
    constructor(properties) {
        Object.assign(this, properties);
    }

    show() {
        this.visible = true;
    }

    hide() {
        this.visible = false;
    }

    destroy() {
        this.destroyed = true;
    }
}

class Window {
    constructor() {
        this.children = [];
        this._hbox = {add_child: child => this.children.push(child)};
        this.handlers = new Map();
    }

    connect(signal, callback) {
        assert.equal(signal, 'destroy');
        const id = this.handlers.size + 1;
        this.handlers.set(id, callback);
        return id;
    }

    disconnect(id) {
        this.handlers.delete(id);
    }

    destroy() {
        for (const callback of this.handlers.values())
            callback();
        this.handlers.clear();
        for (const child of this.children)
            child.destroy();
    }
}

const source = fs.readFileSync(path.join(__dirname, '..', 'extension.js'), 'utf8');

async function setup() {
    class Manager {
        constructor() {
            this._osdWindows = [new Window(), new Window()];
            this.calls = [];
        }

        _showOsdWindow(...args) {
            this.calls.push(args);
            return 'native';
        }
    }

    class InjectionManager {
        overrideMethod(prototype, name, create) {
            this.restore = () => {
                prototype[name] = original;
            };
            const original = prototype[name];
            prototype[name] = create(original);
        }

        clear() {
            this.restore();
        }
    }

    const context = vm.createContext({});
    const imports = new Map([
        ['gi://Clutter', {default: {ActorAlign: {CENTER: 1}}}],
        ['gi://Gio', {default: {ThemedIcon}}],
        ['gi://St', {default: {Label}}],
        ['resource:///org/gnome/shell/extensions/extension.js',
            {Extension: class {}, InjectionManager}],
        ['resource:///org/gnome/shell/ui/osdWindow.js', {OsdWindowManager: Manager}],
    ]);

    const module = new vm.SourceTextModule(source, {context});
    await module.link(specifier => {
        const exports = imports.get(specifier);
        assert.ok(exports, specifier);
        return new vm.SyntheticModule(Object.keys(exports), function () {
            for (const [key, value] of Object.entries(exports))
                this.setExport(key, value);
        }, {context});
    });
    await module.evaluate();

    const extension = new module.namespace.default();
    const manager = new Manager();
    const original = Manager.prototype._showOsdWindow;
    extension.enable();

    return {extension, manager, original, Manager};
}

const icon = name => new ThemedIcon(`audio-volume-${name}-symbolic`);

test('preserves native invocation and adds the percentage', async () => {
    const {manager} = await setup();
    const args = [0, icon('medium'), null, 0.456, 1];
    assert.equal(manager._showOsdWindow(...args), 'native');
    assert.deepEqual(manager.calls, [args]);
    assert.equal(manager._osdWindows[0].children[0].text, '46%');
});

test('updates the same label for increasing and decreasing volume', async () => {
    const {manager} = await setup();
    for (const [level, expected] of [[0.2, '20%'], [0.8, '80%'], [0.4, '40%']]) {
        manager._showOsdWindow(0, icon('medium'), null, level, 1);
        assert.equal(manager._osdWindows[0].children[0].text, expected);
    }
    assert.equal(manager._osdWindows[0].children.length, 1);
});

test('handles mute, zero, maximum and amplified volume', async () => {
    const {manager} = await setup();
    for (const [name, level, expected] of [
        ['muted', 0.75, '0%'], ['low', 0, '0%'],
        ['high', 1, '100%'], ['overamplified', 1.25, '125%'],
    ]) {
        manager._showOsdWindow(0, icon(name), null, level, 1.5);
        assert.equal(manager._osdWindows[0].children[0].text, expected);
    }
});

test('leaves other OSDs unchanged and hides an existing percentage', async () => {
    const {manager} = await setup();
    const brightness = new ThemedIcon('display-brightness-symbolic');
    manager._showOsdWindow(0, brightness, null, 0.5, 1);
    const window = manager._osdWindows[0];
    assert.equal(window.children.length, 0);
    manager._showOsdWindow(0, icon('high'), null, 0.8, 1);
    for (const [otherIcon, level] of [
        [brightness, 0.5], [new ThemedIcon('microphone-sensitivity-high-symbolic'), 0.5],
        [null, 0.5], [icon('high'), null], [icon('high'), NaN],
    ]) {
        manager._showOsdWindow(0, otherIcon, null, level, 1);
        assert.equal(window.children[0].visible, false);
        manager._showOsdWindow(0, icon('high'), null, 0.8, 1);
        assert.equal(window.children[0].visible, true);
    }
});

test('handles separate monitor windows and their destruction', async () => {
    const {extension, manager} = await setup();
    manager._showOsdWindow(0, icon('low'), null, 0.2, 1);
    manager._showOsdWindow(1, icon('high'), null, 0.8, 1);
    assert.equal(manager._osdWindows[0].children[0].text, '20%');
    assert.equal(manager._osdWindows[1].children[0].text, '80%');
    manager._osdWindows[1].destroy();
    assert.equal(extension._labels.size, 1);
    extension.disable();
});

test('restores native method and removes labels on disable and re-enable', async () => {
    const {extension, manager, original, Manager} = await setup();
    const window = manager._osdWindows[0];
    manager._showOsdWindow(0, icon('low'), null, 0.2, 1);
    const label = window.children[0];
    extension.disable();
    assert.equal(Manager.prototype._showOsdWindow, original);
    assert.equal(label.destroyed, true);
    assert.equal(window.handlers.size, 0);
    extension.enable();
    manager._showOsdWindow(0, icon('high'), null, 0.9, 1);
    assert.equal(window.children[1].text, '90%');
    extension.disable();
    assert.equal(Manager.prototype._showOsdWindow, original);
});
