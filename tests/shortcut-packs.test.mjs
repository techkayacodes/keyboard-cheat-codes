import test from 'node:test';
import assert from 'node:assert/strict';
import { BASH_SHORTCUTS, BLENDER_SHORTCUTS, shortcutMatches, virtualKeyEvent, toggleVirtualModifier, virtualModifierKind } from '../js/shortcut-packs.mjs';

test('Bash Readline uses Control on every platform and avoids tab-closing shortcuts', () => {
  assert.equal(new Set(BASH_SHORTCUTS.map((s) => s.id)).size, BASH_SHORTCUTS.length);
  assert.deepEqual(BASH_SHORTCUTS.map((s) => s.code).sort(),
    ['KeyA', 'KeyE', 'KeyK', 'KeyL', 'KeyR', 'KeyT', 'KeyU', 'KeyY']);
  for (const s of BASH_SHORTCUTS) {
    for (const isMac of [false, true]) {
      assert.ok(shortcutMatches(s, { ctrl: true }, s.code, isMac));
      assert.equal(shortcutMatches(s, { meta: true }, s.code, isMac), false);
      assert.equal(shortcutMatches(s, { ctrl: true, shift: true }, s.code, isMac), false);
      assert.equal(shortcutMatches(s, {}, s.code, isMac), false);
    }
  }
});

test('Blender pack has nine distinct, useful shortcuts', () => {
  assert.equal(BLENDER_SHORTCUTS.length, 9);
  assert.equal(new Set(BLENDER_SHORTCUTS.map((s) => s.id)).size, 9);
  assert.ok(BLENDER_SHORTCUTS.some((s) => s.code === 'Tab'));
  assert.ok(BLENDER_SHORTCUTS.some((s) => s.code === 'F12'));
});

test('unmodified Blender shortcuts match real key events', () => {
  const move = BLENDER_SHORTCUTS.find((s) => s.id === 'blender-move');
  assert.ok(shortcutMatches(move, {}, 'KeyG', false));
  assert.ok(shortcutMatches(move, {}, 'KeyG', true));
  assert.equal(shortcutMatches(move, { shift: true }, 'KeyG', false), false);
  assert.equal(shortcutMatches(move, {}, 'KeyR', false), false);
});

test('Shift+A matches only the Add menu combination', () => {
  const add = BLENDER_SHORTCUTS.find((s) => s.id === 'blender-add');
  assert.ok(shortcutMatches(add, { shift: true }, 'KeyA', false));
  assert.equal(shortcutMatches(add, {}, 'KeyA', false), false);
});

test('Save catches Ctrl+S on Windows/Linux and Command+S on macOS', () => {
  const save = BLENDER_SHORTCUTS.find((s) => s.id === 'blender-save');
  assert.ok(shortcutMatches(save, { ctrl: true }, 'KeyS', false));
  assert.ok(shortcutMatches(save, { meta: true }, 'KeyS', true));
  assert.equal(shortcutMatches(save, { meta: true }, 'KeyS', false), false);
  assert.equal(shortcutMatches(save, { ctrl: true }, 'KeyS', true), false);
});

test('ordinary shortcuts keep legacy control + meta and modifier semantics', () => {
  assert.ok(shortcutMatches({ code: 'KeyC', mod: true }, { ctrl: true }, 'KeyC', false));
  assert.ok(shortcutMatches({ code: 'KeyC', mod: true }, { meta: true }, 'KeyC', true));
  assert.ok(shortcutMatches({ code: 'Space', ctrlMac: true }, { ctrl: true, meta: true }, 'Space', true));
});

test('on-screen Ctrl then S produces a virtual Ctrl+S event', () => {
  const save = BLENDER_SHORTCUTS.find((s) => s.id === 'blender-save');
  let modifiers = { shift: false, ctrl: false, meta: false };
  modifiers = toggleVirtualModifier(modifiers, 'ControlLeft');
  const s = virtualKeyEvent('KeyS', 's', modifiers);
  assert.ok(shortcutMatches(save, s, s.code, false));
  assert.equal(shortcutMatches(save, s, s.code, true), false);
  modifiers = toggleVirtualModifier(modifiers, 'ControlRight');
  assert.equal(modifiers.ctrl, false);
});

test('on-screen Command then S produces a virtual Meta+S event on macOS', () => {
  const save = BLENDER_SHORTCUTS.find((s) => s.id === 'blender-save');
  let modifiers = { shift: false, ctrl: false, meta: false };
  modifiers = toggleVirtualModifier(modifiers, 'MetaLeft');
  const s = virtualKeyEvent('KeyS', 's', modifiers);
  assert.ok(shortcutMatches(save, s, s.code, true));
  assert.equal(shortcutMatches(save, s, s.code, false), false);
});

test('on-screen modifiers toggle without affecting plain key matches', () => {
  let modifiers = { shift: false, ctrl: false, meta: false };
  modifiers = toggleVirtualModifier(modifiers, 'ShiftLeft');
  const add = BLENDER_SHORTCUTS.find((s) => s.id === 'blender-add');
  const a = virtualKeyEvent('KeyA', 'A', modifiers);
  assert.ok(shortcutMatches(add, a, a.code, false));
  modifiers = toggleVirtualModifier(modifiers, 'ShiftRight');
  assert.deepEqual(modifiers, { shift: false, ctrl: false, meta: false });
  assert.equal(virtualModifierKind('KeyA'), null);
});
