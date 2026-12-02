import { describe, expect, it } from 'vitest';
import { cellKey, pastedCell } from '../src/ui/markdown/tableCells';

const key = (k: string, mods: Partial<{ ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean; isComposing: boolean }> = {}) => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...mods,
});

// A table with its header on line 4 and rows on lines 6–7 (line 5 is the separator), two columns.
const LINES = [4, 6, 7];

describe('spreadsheet keys on a table cell', () => {
  it('moves the selection with the arrows, staying inside the table', () => {
    expect(cellKey(key('ArrowDown'), { line: 4, col: 0 }, LINES, 2, true)).toEqual({ kind: 'select', to: { line: 6, col: 0 } });
    expect(cellKey(key('ArrowUp'), { line: 6, col: 1 }, LINES, 2, true)).toEqual({ kind: 'select', to: { line: 4, col: 1 } });
    expect(cellKey(key('ArrowRight'), { line: 7, col: 0 }, LINES, 2, true)).toEqual({ kind: 'select', to: { line: 7, col: 1 } });
    expect(cellKey(key('ArrowRight'), { line: 7, col: 1 }, LINES, 2, true)).toBeNull();
    expect(cellKey(key('ArrowUp'), { line: 4, col: 0 }, LINES, 2, true)).toBeNull();
  });

  it('moves across and on to the next row with Tab, back with Shift+Tab, and lets Tab leave at the ends', () => {
    expect(cellKey(key('Tab'), { line: 6, col: 1 }, LINES, 2, false)).toEqual({ kind: 'select', to: { line: 7, col: 0 } });
    expect(cellKey(key('Tab', { shiftKey: true }), { line: 6, col: 0 }, LINES, 2, false)).toEqual({ kind: 'select', to: { line: 4, col: 1 } });
    expect(cellKey(key('Tab'), { line: 7, col: 1 }, LINES, 2, false)).toBeNull();
    expect(cellKey(key('Tab', { shiftKey: true }), { line: 4, col: 0 }, LINES, 2, false)).toBeNull();
  });

  it('copies the whole cell with Ctrl or ⌘+C, even in a read-only table', () => {
    expect(cellKey(key('c', { ctrlKey: true }), { line: 6, col: 0 }, LINES, 2, false)).toEqual({ kind: 'copy' });
    expect(cellKey(key('C', { metaKey: true }), { line: 6, col: 0 }, LINES, 2, false)).toEqual({ kind: 'copy' });
  });

  it('edits, cuts and clears only editable tables', () => {
    const at = { line: 6, col: 0 };
    expect(cellKey(key('Enter'), at, LINES, 2, true)).toEqual({ kind: 'edit' });
    expect(cellKey(key('F2'), at, LINES, 2, true)).toEqual({ kind: 'edit' });
    expect(cellKey(key('x', { ctrlKey: true }), at, LINES, 2, true)).toEqual({ kind: 'cut' });
    expect(cellKey(key('Delete'), at, LINES, 2, true)).toEqual({ kind: 'clear' });
    expect(cellKey(key('Backspace'), at, LINES, 2, true)).toEqual({ kind: 'clear' });
    for (const k of [key('Enter'), key('x', { ctrlKey: true }), key('Delete'), key('a')]) expect(cellKey(k, at, LINES, 2, false)).toBeNull();
  });

  it('starts editing with a typed character, replacing the cell', () => {
    expect(cellKey(key('a'), { line: 6, col: 0 }, LINES, 2, true)).toEqual({ kind: 'edit', text: 'a' });
    expect(cellKey(key('ж'), { line: 6, col: 0 }, LINES, 2, true)).toEqual({ kind: 'edit', text: 'ж' });
  });

  it('leaves other keys alone: shortcuts, IME composition, Escape leaves the table', () => {
    const at = { line: 6, col: 0 };
    expect(cellKey(key('s', { ctrlKey: true }), at, LINES, 2, true)).toBeNull();
    expect(cellKey(key('a', { altKey: true }), at, LINES, 2, true)).toBeNull();
    expect(cellKey(key('a', { isComposing: true }), at, LINES, 2, true)).toBeNull();
    expect(cellKey(key('Shift'), at, LINES, 2, true)).toBeNull();
    expect(cellKey(key('Escape'), at, LINES, 2, true)).toEqual({ kind: 'leave' });
  });
});

describe('pastedCell', () => {
  it('makes pasted text one line', () => {
    expect(pastedCell('a\tb\r\nc\n')).toBe('a b c');
    expect(pastedCell('plain')).toBe('plain');
  });
});
