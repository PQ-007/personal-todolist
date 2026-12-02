/**
 * Tables work like a spreadsheet: a click selects a cell, a second click (or Enter, F2, or just
 * typing) edits it, the arrows and Tab move the selection, Ctrl/⌘+C copies the whole cell,
 * Ctrl/⌘+X cuts it and Delete clears it. This is the key handling both table renderers share
 * (MarkdownView's and the live preview's).
 */

export interface CellPos {
  line: number;
  col: number;
}

export type CellAction =
  | { kind: 'select'; to: CellPos }
  /** Start editing; with `text`, replacing the cell's content with it (a key typed on the cell). */
  | { kind: 'edit'; text?: string }
  | { kind: 'copy' }
  | { kind: 'cut' }
  | { kind: 'clear' }
  | { kind: 'leave' };

interface Key {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  isComposing?: boolean;
}

/**
 * What `e`, pressed on the selected cell `at`, does. `lines` are the table's source lines, header
 * row first; `cols` its column count. Only editable tables edit, cut and clear. Null: not ours.
 */
export function cellKey(e: Key, at: CellPos, lines: readonly number[], cols: number, editable: boolean): CellAction | null {
  if (e.isComposing) return null;
  const mod = e.ctrlKey || e.metaKey;
  const r = lines.indexOf(at.line);
  const to = (row: number, col: number): CellAction | null =>
    row >= 0 && row < lines.length && col >= 0 && col < cols ? { kind: 'select', to: { line: lines[row]!, col } } : null;

  if (mod && !e.altKey && !e.shiftKey) {
    const k = e.key.toLowerCase();
    if (k === 'c') return { kind: 'copy' };
    if (k === 'x' && editable) return { kind: 'cut' };
    return null;
  }
  if (mod || e.altKey) return null;
  switch (e.key) {
    case 'ArrowUp':
      return to(r - 1, at.col);
    case 'ArrowDown':
      return to(r + 1, at.col);
    case 'ArrowLeft':
      return to(r, at.col - 1);
    case 'ArrowRight':
      return to(r, at.col + 1);
    case 'Tab': {
      // Across, then on to the next (or previous) row.
      const i = r * cols + at.col + (e.shiftKey ? -1 : 1);
      return to(Math.floor(i / cols), ((i % cols) + cols) % cols) ?? null;
    }
    case 'Escape':
      return { kind: 'leave' };
    case 'Enter':
    case 'F2':
      return editable ? { kind: 'edit' } : null;
    case 'Delete':
    case 'Backspace':
      return editable ? { kind: 'clear' } : null;
  }
  // A printable character starts editing with it, as in a spreadsheet.
  if (editable && [...e.key].length === 1) return { kind: 'edit', text: e.key };
  return null;
}

/** Puts `text` on the clipboard, the modern way when allowed, else through a hidden field. */
export function copyText(text: string): void {
  const fallback = () => {
    const active = document.activeElement as HTMLElement | null;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      /* nothing more we can do */
    }
    ta.remove();
    active?.focus({ preventScroll: true });
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(fallback);
  else fallback();
}

/** Text pasted onto a cell: one line (a cell can't hold more), tabs as spaces. */
export const pastedCell = (text: string) => text.replace(/\r?\n+$/, '').replace(/\r?\n/g, ' ').replace(/\t/g, ' ');
