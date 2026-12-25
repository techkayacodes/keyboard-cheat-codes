// Interactive Blender shortcuts for the 3D Viewport. The generic `mod` flag
// uses Ctrl on Windows/Linux and Command on macOS for the Save command.
export const BLENDER_SHORTCUTS = [
  { id: 'blender-move', name: 'Move / Grab', code: 'KeyG' },
  { id: 'blender-rotate', name: 'Rotate', code: 'KeyR' },
  { id: 'blender-scale', name: 'Scale', code: 'KeyS' },
  { id: 'blender-add', name: 'Add menu', code: 'KeyA', shift: true },
  { id: 'blender-edit', name: 'Toggle Edit Mode', code: 'Tab' },
  { id: 'blender-extrude', name: 'Extrude', code: 'KeyE' },
  { id: 'blender-duplicate', name: 'Duplicate', code: 'KeyD', shift: true },
  { id: 'blender-render', name: 'Render image', code: 'F12' },
  { id: 'blender-save', name: 'Save Blender file', code: 'KeyS', mod: true },
];

// Readline's default Emacs bindings use Control even on macOS.
// Omit Ctrl+W because browsers can close the tab before the page sees it.
export const BASH_SHORTCUTS = [
  { id: 'bash-history', name: 'Search history backward', code: 'KeyR', ctrl: true },
  { id: 'bash-start', name: 'Move to start of line', code: 'KeyA', ctrl: true },
  { id: 'bash-end', name: 'Move to end of line', code: 'KeyE', ctrl: true },
  { id: 'bash-clear', name: 'Clear screen', code: 'KeyL', ctrl: true },
  { id: 'bash-kill', name: 'Cut to end of line', code: 'KeyK', ctrl: true },
  { id: 'bash-discard', name: 'Cut to start of line', code: 'KeyU', ctrl: true },
  { id: 'bash-yank', name: 'Paste last cut text', code: 'KeyY', ctrl: true },
  { id: 'bash-transpose', name: 'Transpose characters', code: 'KeyT', ctrl: true },
];

// Centralize matching so unmodified keys are correctly compared with false
// instead of undefined (Boolean(event.ctrl) can never equal undefined).
export function shortcutMatches(shortcut, event, code, isMac) {
  if (shortcut.code !== code) return false;
  const wantCtrl = shortcut.ctrl || shortcut.ctrlMac ? true : shortcut.meta ? false : !!shortcut.mod && !isMac;
  const wantMeta = shortcut.ctrlMac ? true : shortcut.meta ? true : !!shortcut.mod && isMac;
  return !!event.ctrl === wantCtrl && !!event.meta === wantMeta &&
    !!event.alt === !!shortcut.alt && !!event.shift === !!shortcut.shift;
}

// On-screen modifier keys latch until the next ordinary key is clicked.
export function virtualModifierKind(code) {
  if (/^Shift(Left|Right)$/.test(code)) return 'shift';
  if (/^Control(Left|Right)$/.test(code)) return 'ctrl';
  if (/^Meta(Left|Right)$/.test(code)) return 'meta';
  return null;
}

export function toggleVirtualModifier(modifiers, code) {
  const kind = virtualModifierKind(code);
  return kind ? { ...modifiers, [kind]: !modifiers[kind] } : modifiers;
}

export function virtualKeyEvent(code, key, modifiers) {
  return { code, key, virtual: true, shift: !!modifiers.shift, ctrl: !!modifiers.ctrl, meta: !!modifiers.meta };
}
