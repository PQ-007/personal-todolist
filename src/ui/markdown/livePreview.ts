import { ensureSyntaxTree, syntaxTree } from '@codemirror/language';
import { StateField, type EditorState, type Range } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, WidgetType, type DecorationSet, type ViewUpdate } from '@codemirror/view';
import type { SyntaxNodeRef } from '@lezer/common';
import { cellText, parseMarkdown, type Inline } from '../../domain/markdown/parse';
import { addTableColumn, addTableRow, deleteTableColumn, deleteTableRow, moveTableRow, setTableCell } from '../../domain/markdown/tables';
import { t } from '../../i18n';
import { cellKey, copyText, pastedCell, type CellPos } from './tableCells';

/**
 * Obsidian-style live preview for CodeMirror: markdown is shown formatted while you type, and
 * its markup (##, **, [ ], links…) only appears on the element the cursor is in.
 */

/** A real checkbox in place of "[ ]" / "[x]"; clicking it flips the mark in the text. */
class CheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly pos: number,
  ) {
    super();
  }
  eq(o: CheckboxWidget) {
    return o.checked === this.checked && o.pos === this.pos;
  }
  toDOM(view: EditorView) {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = this.checked;
    box.className = 'cm-md-check';
    box.addEventListener('mousedown', (e) => e.preventDefault());
    box.addEventListener('click', (e) => {
      e.preventDefault();
      view.dispatch({ changes: { from: this.pos + 1, to: this.pos + 2, insert: this.checked ? ' ' : 'x' } });
    });
    return box;
  }
}

class BulletWidget extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    const dot = document.createElement('span');
    dot.className = 'cm-md-bullet';
    dot.textContent = '•';
    return dot;
  }
}

const STYLES: Record<string, string> = {
  Emphasis: 'cm-md-em',
  StrongEmphasis: 'cm-md-strong',
  Strikethrough: 'cm-md-strike',
  InlineCode: 'cm-md-code',
};
/** Inline elements whose markers hide when the cursor is elsewhere. */
const INLINE_MARKS = new Set(['EmphasisMark', 'StrikethroughMark', 'CodeMark']);

function decorate(view: EditorView): DecorationSet {
  const { state } = view;
  const doc = state.doc;
  // Markup shows only where you're editing: not while the editor isn't focused.
  const focused = view.hasFocus;
  const touches = (from: number, to: number) => focused && state.selection.ranges.some((r) => r.from <= to && r.to >= from);
  const out: Range<Decoration>[] = [];
  const hide = (from: number, to: number) => from < to && out.push(Decoration.replace({}).range(from, to));
  const mark = (cls: string, from: number, to: number) => from < to && out.push(Decoration.mark({ class: cls }).range(from, to));
  const lineClass = (cls: string, pos: number) => out.push(Decoration.line({ class: cls }).range(doc.lineAt(pos).from));
  /** End of a marker plus the space after it ("## ", "> "). */
  const withSpace = (to: number) => (doc.sliceString(to, to + 1) === ' ' ? to + 1 : to);
  const eachLine = (from: number, to: number, cls: string) => {
    for (let pos = from; pos <= to; ) {
      const line = doc.lineAt(pos);
      lineClass(cls, line.from);
      pos = line.to + 1;
    }
  };

  for (const { from, to } of view.visibleRanges) {
    syntaxTree(state).iterate({
      from,
      to,
      enter: (n: SyntaxNodeRef) => {
        const parent = n.node.parent;
        // Tables are drawn and edited as tables (see `tables`).
        if (n.name === 'Table') return false;
        const heading = /^ATXHeading(\d)$/.exec(n.name);
        if (heading) lineClass(`cm-md-h cm-md-h${heading[1]}`, n.from);
        else if (STYLES[n.name]) mark(STYLES[n.name]!, n.from, n.to);
        else if (n.name === 'HeaderMark' && parent) {
          if (touches(parent.from, parent.to)) mark('cm-md-syntax', n.from, n.to);
          else hide(n.from, withSpace(n.to));
        } else if (INLINE_MARKS.has(n.name) && parent && STYLES[parent.name]) {
          if (touches(parent.from, parent.to)) mark('cm-md-syntax', n.from, n.to);
          else hide(n.from, n.to);
        } else if (n.name === 'Link') {
          const active = touches(n.from, n.to);
          mark('cm-md-link', n.from, n.to);
          if (!active) {
            // Show only the label: hide "[", "](url)".
            for (let c = n.node.firstChild; c; c = c.nextSibling) if (c.name === 'LinkMark' || c.name === 'URL') hide(c.from, c.to);
          }
          return false;
        } else if (n.name === 'URL' && parent?.name !== 'Link') mark('cm-md-link', n.from, n.to);
        else if (n.name === 'Blockquote') eachLine(n.from, n.to, 'cm-md-quote');
        else if (n.name === 'QuoteMark') {
          const line = doc.lineAt(n.from);
          if (touches(line.from, line.to)) mark('cm-md-syntax', n.from, n.to);
          else hide(n.from, withSpace(n.to));
        } else if (n.name === 'FencedCode') {
          eachLine(n.from, n.to, 'cm-md-codeblock');
          for (let c = n.node.firstChild; c; c = c.nextSibling) if (c.name === 'CodeMark' || c.name === 'CodeInfo') mark('cm-md-syntax', c.from, c.to);
          return false;
        } else if (n.name === 'HorizontalRule') {
          lineClass('cm-md-hr', n.from);
          if (!touches(n.from, n.to)) hide(n.from, n.to);
        } else if (n.name === 'ListMark' && parent) {
          const task = parent.getChild('Task');
          const marker = task?.getChild('TaskMarker');
          if (task && marker) {
            const checked = /x/i.test(doc.sliceString(marker.from, marker.to));
            if (checked) mark('cm-md-done', withSpace(marker.to), task.to);
            // "- [ ]" becomes a checkbox unless the cursor is right on it.
            if (touches(n.from, marker.to)) mark('cm-md-syntax', n.from, marker.to);
            else {
              hide(n.from, marker.from);
              out.push(Decoration.replace({ widget: new CheckboxWidget(checked, marker.from) }).range(marker.from, marker.to));
            }
          } else if (/^[-*+]$/.test(doc.sliceString(n.from, n.to))) {
            if (touches(n.from, n.to)) mark('cm-md-syntax', n.from, n.to);
            else out.push(Decoration.replace({ widget: new BulletWidget() }).range(n.from, n.to));
          } else mark('cm-md-num', n.from, n.to);
        }
        return undefined;
      },
    });
  }
  return Decoration.set(out, true);
}

const CHECK_CELL = /^\[( |x|X)\]$/;

/** Inline markdown as DOM nodes (text only: nothing is parsed as HTML). */
function inlineDom(nodes: Inline[], parent: HTMLElement) {
  for (const n of nodes) {
    if (n.t === 'text') parent.append(n.v);
    else if (n.t === 'code') {
      const c = document.createElement('code');
      c.textContent = n.v;
      parent.append(c);
    } else if (n.t === 'link') {
      const a = document.createElement('a');
      a.href = n.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      inlineDom(n.c, a);
      parent.append(a);
    } else {
      const el = document.createElement(n.t === 'strong' ? 'strong' : n.t === 'em' ? 'em' : 'del');
      inlineDom(n.c, el);
      parent.append(el);
    }
  }
}

/** A cell to open for typing once a table is first drawn (a table just inserted). */
let pendingCell: { from: number; line: number; col: number } | null = null;
/**
 * How to open (or select) a cell of the table drawn last at each position. Saving a cell redraws
 * its table during the save itself, so the next cell can be opened right after it: no keystroke
 * typed just after Tab or Enter is lost.
 */
const openers = new Map<number, (line: number, col: number, text?: string) => void>();
const selectors = new Map<number, (line: number, col: number) => void>();

/**
 * A pipe table drawn as a table that works like a spreadsheet (see tableCells.ts): click a cell
 * to select it, Ctrl/⌘+C copies all of it, a second click, Enter or typing edits it (Enter then
 * goes down a row, adding one at the end; Tab and Shift+Tab move across; Escape leaves it).
 * Checkbox cells tick, rows and columns can be added, and rows deleted. The markdown source never shows.
 */
class TableWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly from: number,
  ) {
    super();
  }
  eq(o: TableWidget) {
    return o.text === this.text && o.from === this.from;
  }
  ignoreEvent() {
    return true;
  }

  /**
   * Replaces this table's text, then opens cell `open` (line and column in the table) of the
   * redrawn table for typing, or selects cell `select`.
   */
  private write(view: EditorView, next: string, open: CellPos | null = null, select: CellPos | null = null) {
    view.dispatch({ changes: { from: this.from, to: this.from + this.text.length, insert: next } });
    if (open) openers.get(this.from)?.(open.line, open.col);
    else if (select) selectors.get(this.from)?.(select.line, select.col);
  }

  toDOM(view: EditorView) {
    const wrap = document.createElement('div');
    wrap.className = 'cm-md-tablewrap';
    const block = parseMarkdown(this.text).find((b) => b.t === 'table');
    if (block?.t !== 'table') {
      wrap.textContent = this.text;
      return wrap;
    }
    const cols = block.head.raw.length;
    const rows = [block.head, ...block.rows];
    const lastLine = block.rows.at(-1)?.line ?? 1;
    const lines = rows.map((x) => x.line);
    const cellEls = new Map<string, HTMLElement>();
    const keyOf = (line: number, col: number) => `${line}:${col}`;
    const selectCell = (line: number, col: number) => cellEls.get(keyOf(line, col))?.focus();

    /** Opens a cell for typing, with its text, or replacing it with `typed` (a key pressed on the selected cell). */
    const openCell = (line: number, col: number, typed?: string) => {
      const cell = cellEls.get(keyOf(line, col));
      const row = rows.find((x) => x.line === line);
      if (!cell || !row || cell.querySelector('input')) return;
      const raw = row.raw[col] ?? '';
      if (CHECK_CELL.test(raw)) return;
      const shown = [...cell.childNodes];
      const input = document.createElement('input');
      input.className = 'cm-md-cellinput';
      input.value = typed ?? cellText(raw);
      cell.replaceChildren(input);
      cell.classList.add('editing');
      let done = false;
      const close = () => {
        cell.classList.remove('editing');
        cell.replaceChildren(...shown);
      };
      /** Saves, then selects `next` (none: the cell was left by clicking elsewhere). */
      const finish = (next: CellPos | null, addRow = false) => {
        if (done) return;
        done = true;
        const value = input.value;
        if (value === cellText(raw) && !addRow) {
          close();
          if (next) selectCell(next.line, next.col);
          return;
        }
        let text = value === cellText(raw) ? this.text : setTableCell(this.text, line, col, value);
        if (addRow) text = addTableRow(text, lastLine, cols);
        this.write(view, text, null, next);
      };
      input.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          // Down a row; past the last row, a new row.
          if (line === lastLine && line !== 0) finish({ line: lastLine + 1, col }, true);
          else finish({ line: lines[lines.indexOf(line) + 1] ?? line, col });
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const a = cellKey(e, { line, col }, lines, cols, true);
          finish(a?.kind === 'select' ? a.to : { line, col });
        } else if (e.key === 'Escape') {
          // Leaves the cell keeping what was typed (and doesn't close the dialog).
          e.preventDefault();
          e.stopPropagation();
          finish({ line, col });
        }
      });
      input.addEventListener('paste', (e) => {
        // A cell holds one line.
        const text = e.clipboardData?.getData('text/plain') ?? '';
        if (!/[\r\n\t]/.test(text)) return;
        e.preventDefault();
        input.setRangeText(pastedCell(text), input.selectionStart ?? input.value.length, input.selectionEnd ?? input.value.length, 'end');
      });
      input.addEventListener('blur', () => finish(null));
      input.focus();
      if (typed == null) input.select();
      else input.setSelectionRange(typed.length, typed.length);
    };

    /** Spreadsheet keys on a selected cell (see tableCells.ts). */
    const cellKeys = (cell: HTMLElement, line: number, col: number, raw: string) => {
      const pos = { line, col };
      cell.tabIndex = -1;
      cell.dataset.cell = keyOf(line, col);
      cell.addEventListener('keydown', (e) => {
        if (e.target !== cell || e.keyCode === 229) return;
        const a = cellKey(e, pos, lines, cols, true);
        if (!a) return;
        e.preventDefault();
        e.stopPropagation();
        switch (a.kind) {
          case 'select':
            return selectCell(a.to.line, a.to.col);
          case 'edit':
            if (CHECK_CELL.test(raw) && line !== 0) return this.write(view, setTableCell(this.text, line, col, raw === '[ ]' ? '[x]' : '[ ]'), null, pos);
            return openCell(line, col, a.text);
          case 'copy':
            return copyText(cellText(raw));
          case 'cut':
            copyText(cellText(raw));
            return this.write(view, setTableCell(this.text, line, col, ''), null, pos);
          case 'clear':
            return this.write(view, setTableCell(this.text, line, col, ''), null, pos);
          case 'leave':
            return view.focus();
        }
      });
      cell.addEventListener('paste', (e) => {
        if (e.target !== cell) return;
        e.preventDefault();
        this.write(view, setTableCell(this.text, line, col, pastedCell(e.clipboardData?.getData('text/plain') ?? '')), null, pos);
      });
      // A click selects the cell; a click on the selected cell edits it.
      cell.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || (e.target as Element).closest('a,input,button,.cm-md-rowgrip')) return;
        e.preventDefault();
        if (document.activeElement === cell) return openCell(line, col);
        cell.focus();
        // Leaving a cell being typed in saves it, which redraws the table: select in the new one.
        if (!cell.isConnected) selectors.get(this.from)?.(line, col);
      });
    };

    const table = document.createElement('table');
    table.className = 'cm-md-table';
    const rowEl = (row: typeof block.head, head: boolean) => {
      const tr = document.createElement('tr');
      if (!head && row.raw.some((r) => /^\[[xX]\]$/.test(r))) tr.className = 'done';
      row.raw.forEach((raw, c) => {
        const cell = document.createElement(head ? 'th' : 'td');
        cellEls.set(keyOf(row.line, c), cell);
        if (block.align[c]) cell.style.textAlign = block.align[c]!;
        const check = head ? null : CHECK_CELL.exec(raw);
        if (check) {
          const box = document.createElement('input');
          box.type = 'checkbox';
          box.checked = check[1] !== ' ';
          box.className = 'cm-md-check';
          box.addEventListener('mousedown', (e) => e.preventDefault());
          box.addEventListener('click', (e) => {
            e.preventDefault();
            this.write(view, setTableCell(this.text, row.line, c, box.checked ? '[x]' : '[ ]'));
          });
          cell.className = 'cm-md-checkcell';
          cell.append(box);
        } else inlineDom(row.cells[c] ?? [], cell);
        cellKeys(cell, row.line, c, raw);
        // Deleting a column, from its header (a table keeps at least one).
        if (head && cols > 1) {
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'cm-md-coldel';
          del.title = t('md.deleteColumn');
          del.setAttribute('aria-label', t('md.deleteColumn'));
          del.textContent = '×';
          del.addEventListener('mousedown', (e) => e.preventDefault());
          del.addEventListener('click', () => this.write(view, deleteTableColumn(this.text, c)));
          cell.append(del);
        }
        tr.append(cell);
      });
      // Moving a row: a grip in its first cell, dragged by mouse or touch onto another row.
      if (!head) {
        tr.dataset.line = String(row.line);
        const grip = document.createElement('span');
        grip.className = 'cm-md-rowgrip';
        grip.title = t('md.moveRow');
        grip.textContent = '⠿';
        grip.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          grip.setPointerCapture(e.pointerId);
          tr.classList.add('dragging');
          let target: { line: number; place: 'before' | 'after' } | null = null;
          const clear = () => table.querySelectorAll('tr.drop-before,tr.drop-after').forEach((x) => x.classList.remove('drop-before', 'drop-after'));
          const move = (ev: PointerEvent) => {
            clear();
            const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('tr[data-line]');
            if (!over || over === tr || !table.contains(over)) return void (target = null);
            const r = over.getBoundingClientRect();
            const place = ev.clientY < r.top + r.height / 2 ? 'before' : 'after';
            over.classList.add('drop-' + place);
            target = { line: Number(over.dataset.line), place };
          };
          const up = () => {
            grip.removeEventListener('pointermove', move);
            grip.removeEventListener('pointerup', up);
            grip.removeEventListener('pointercancel', up);
            clear();
            tr.classList.remove('dragging');
            if (target) this.write(view, moveTableRow(this.text, row.line, target.line, target.place));
          };
          grip.addEventListener('pointermove', move);
          grip.addEventListener('pointerup', up);
          grip.addEventListener('pointercancel', up);
        });
        tr.firstElementChild?.prepend(grip);
      }
      // Deleting a row: a button in its last cell, shown on hover (no extra column).
      if (!head) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'cm-md-rowdel';
        del.title = t('md.deleteRow');
        del.setAttribute('aria-label', t('md.deleteRow'));
        del.textContent = '×';
        del.addEventListener('mousedown', (e) => e.preventDefault());
        del.addEventListener('click', () => this.write(view, deleteTableRow(this.text, row.line)));
        tr.lastElementChild?.append(del);
      }
      return tr;
    };
    const thead = document.createElement('thead');
    thead.append(rowEl(block.head, true));
    const tbody = document.createElement('tbody');
    for (const row of block.rows) tbody.append(rowEl(row, false));
    table.append(thead, tbody);

    const tools = document.createElement('div');
    tools.className = 'cm-md-tabletools';
    const tool = (label: string, run: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '+ ' + label;
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', run);
      tools.append(b);
    };
    tool(t('md.addRow'), () => this.write(view, addTableRow(this.text, lastLine, cols), { line: lastLine + 1, col: 0 }));
    tool(t('md.addColumn'), () => this.write(view, addTableColumn(this.text, t('md.column')), { line: 0, col: cols }));

    wrap.append(table, tools);
    openers.set(this.from, openCell);
    selectors.set(this.from, selectCell);
    // A table just inserted: open the cell the cursor was put in, once it's on the page.
    const want = pendingCell;
    if (want && want.from === this.from) {
      pendingCell = null;
      requestAnimationFrame(() => openCell(want.line, want.col));
    }
    return wrap;
  }
}

/** Which cell of a table (line and column within it) the cursor at `pos` is in. */
function cellAt(state: EditorState, from: number, pos: number): { line: number; col: number } {
  const before = state.doc.sliceString(from, pos);
  const line = before.split('\n').length - 1;
  const lineText = before.slice(before.lastIndexOf('\n') + 1);
  const pipes = (lineText.replace(/\\\|/g, '').match(/\|/g) ?? []).length;
  const startsWithPipe = /^\s*\|/.test(state.doc.lineAt(pos).text);
  return { line: line === 1 ? 2 : line, col: Math.max(0, pipes - (startsWithPipe ? 1 : 0)) };
}

/**
 * Every table, drawn as a table (a block, so it comes from state, not a view plugin). When the
 * cursor lands inside one (a table just inserted), the cell it's in opens for typing.
 */
function tableDecorations(state: EditorState): DecorationSet {
  const tree = ensureSyntaxTree(state, state.doc.length, 50) ?? syntaxTree(state);
  const head = state.selection.main.head;
  const out: Range<Decoration>[] = [];
  tree.iterate({
    enter: (n) => {
      if (n.name !== 'Table') return undefined;
      if (head > n.from && head < n.to && !pendingCell) pendingCell = { from: n.from, ...cellAt(state, n.from, head) };
      out.push(Decoration.replace({ widget: new TableWidget(state.doc.sliceString(n.from, n.to), n.from), block: true }).range(n.from, n.to));
      return false;
    },
  });
  return Decoration.set(out, true);
}

const tables = StateField.define<DecorationSet>({
  create: tableDecorations,
  update: (deco, tr) => (tr.docChanged || tr.selection || syntaxTree(tr.startState) !== syntaxTree(tr.state) ? tableDecorations(tr.state) : deco),
  provide: (f) => EditorView.decorations.from(f),
});

const inline = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = decorate(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged || u.selectionSet || u.focusChanged) this.decorations = decorate(u.view);
    }
  },
  { decorations: (v) => v.decorations },
);

/** Live preview: inline formatting, checklists and bullets (a view plugin), and tables (a state field). */
export const livePreview = [inline, tables];
