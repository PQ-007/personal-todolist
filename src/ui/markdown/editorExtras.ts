import { Prec, StateEffect, StateField, type EditorState } from '@codemirror/state';
import { Decoration, EditorView, gutter, GutterMarker, keymap, showTooltip, type DecorationSet, type Tooltip } from '@codemirror/view';
import { insertLinePrefix, type Edit } from '../../domain/editing';
import { moveListItem } from '../../domain/markdown/lists';
import { insertTable } from '../../domain/markdown/tables';
import { t, type MsgKey } from '../../i18n';

/* ==========================================================================
   The "/" menu: type "/" at the start of a line (or after a space) to insert a block
   ========================================================================== */

interface SlashItem {
  id: string;
  /** A short mark shown before the name, like the markdown it inserts. */
  mark: string;
  label: MsgKey;
  run: (doc: string, pos: number) => Edit;
}

/** A line of its own: replaces an empty line, else goes on a new line after this one. */
function block(doc: string, pos: number, text: string, caretOffset = text.length): Edit {
  const start = doc.lastIndexOf('\n', pos - 1) + 1;
  const endRaw = doc.indexOf('\n', pos);
  const end = endRaw === -1 ? doc.length : endRaw;
  if (!doc.slice(start, end).trim()) return { from: start, to: end, text, caret: start + caretOffset };
  return { from: end, to: end, text: '\n' + text, caret: end + 1 + caretOffset };
}

const ITEMS: SlashItem[] = [
  { id: 'todo', mark: '[ ]', label: 'md.checklist', run: (d, p) => insertLinePrefix(d, p, '- [ ] ') },
  { id: 'bullet', mark: '•', label: 'md.bullet', run: (d, p) => insertLinePrefix(d, p, '- ') },
  { id: 'number', mark: '1.', label: 'slash.numbered', run: (d, p) => insertLinePrefix(d, p, '1. ') },
  { id: 'h1', mark: 'H1', label: 'slash.h1', run: (d, p) => insertLinePrefix(d, p, '# ') },
  { id: 'h2', mark: 'H2', label: 'slash.h2', run: (d, p) => insertLinePrefix(d, p, '## ') },
  { id: 'h3', mark: 'H3', label: 'slash.h3', run: (d, p) => insertLinePrefix(d, p, '### ') },
  { id: 'table', mark: '▦', label: 'md.insertTable', run: (d, p) => insertTable(d, p, t('md.tableCol1'), t('md.tableCol2')) },
  { id: 'quote', mark: '❝', label: 'slash.quote', run: (d, p) => insertLinePrefix(d, p, '> ') },
  { id: 'code', mark: '{ }', label: 'slash.code', run: (d, p) => block(d, p, '```\n\n```', 4) },
  { id: 'divider', mark: '—', label: 'slash.divider', run: (d, p) => block(d, p, '---\n') },
];

interface Slash {
  /** Where the "/" is. */
  from: number;
  /** The highlighted item among those matching. */
  active: number;
}

const setActive = StateEffect.define<number>();
const closeSlash = StateEffect.define<null>();

/** What's typed after the "/". */
const queryOf = (state: EditorState, s: Slash) => state.doc.sliceString(s.from + 1, state.selection.main.head);

/** The items whose name (in the current language) or id starts a word with the query. */
function matching(query: string): SlashItem[] {
  const q = query.toLocaleLowerCase();
  if (!q) return ITEMS;
  return ITEMS.filter((i) => i.id.startsWith(q) || t(i.label).toLocaleLowerCase().split(/\s+/).some((w) => w.startsWith(q)));
}

const slashField = StateField.define<Slash | null>({
  create: () => null,
  update(value, tr) {
    for (const e of tr.effects) {
      if (e.is(closeSlash)) return null;
      if (e.is(setActive) && value) value = { ...value, active: e.value };
    }
    const head = tr.state.selection.main.head;
    // A "/" just typed at the start of a line or after a space opens the menu.
    if (tr.docChanged && tr.isUserEvent('input.type')) {
      let opened: number | null = null;
      tr.changes.iterChanges((_fa, _ta, fromB, _tb, text) => {
        if (text.toString() !== '/') return;
        const before = fromB === 0 ? '' : tr.state.doc.sliceString(fromB - 1, fromB);
        if (before === '' || /\s/.test(before)) opened = fromB;
      });
      if (opened !== null) return { from: opened, active: 0 };
    }
    if (!value) return null;
    const from = tr.changes.mapPos(value.from);
    // Closes once the "/" is gone, the cursor leaves the word, or a space or line break is typed.
    if (tr.state.doc.sliceString(from, from + 1) !== '/' || head <= from || /\s/.test(tr.state.doc.sliceString(from + 1, head))) return null;
    if (!matching(tr.state.doc.sliceString(from + 1, head)).length) return null;
    return { from, active: value.active };
  },
  provide: (f) =>
    showTooltip.from(f, (s): Tooltip | null =>
      s
        ? {
            pos: s.from,
            above: false,
            create: (view) => {
              const dom = document.createElement('div');
              dom.className = 'cm-slash';
              dom.setAttribute('role', 'listbox');
              const render = () => {
                const cur = view.state.field(slashField);
                if (!cur) return;
                const items = matching(queryOf(view.state, cur));
                dom.replaceChildren(
                  ...items.map((item, i) => {
                    const row = document.createElement('div');
                    row.className = 'cm-slash-item' + (i === Math.min(cur.active, items.length - 1) ? ' on' : '');
                    row.setAttribute('role', 'option');
                    const mark = document.createElement('span');
                    mark.className = 'cm-slash-mark';
                    mark.textContent = item.mark;
                    const name = document.createElement('span');
                    name.textContent = t(item.label);
                    row.append(mark, name);
                    row.addEventListener('mousedown', (e) => {
                      e.preventDefault();
                      runItem(view, item);
                    });
                    return row;
                  }),
                );
              };
              render();
              return { dom, update: render };
            },
          }
        : null,
    ),
});

/** Removes the "/query" and inserts the item there. */
function runItem(view: EditorView, item: SlashItem) {
  const s = view.state.field(slashField);
  if (!s) return;
  view.dispatch({ changes: { from: s.from, to: view.state.selection.main.head, insert: '' }, effects: closeSlash.of(null) });
  const e = item.run(view.state.doc.toString(), s.from);
  view.dispatch({ changes: { from: e.from, to: e.to, insert: e.text }, selection: { anchor: e.caret }, userEvent: 'input', scrollIntoView: true });
  view.focus();
}

const slashKeys = Prec.highest(
  keymap.of(
    (['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'] as const).map((key) => ({
      key,
      run: (view: EditorView) => {
        const s = view.state.field(slashField);
        if (!s) return false;
        const items = matching(queryOf(view.state, s));
        const at = Math.min(s.active, items.length - 1);
        if (key === 'Escape') view.dispatch({ effects: closeSlash.of(null) });
        else if (key === 'ArrowDown') view.dispatch({ effects: setActive.of((at + 1) % items.length) });
        else if (key === 'ArrowUp') view.dispatch({ effects: setActive.of((at - 1 + items.length) % items.length) });
        else if (items[at]) runItem(view, items[at]!);
        return true;
      },
    })),
  ),
);

/** Type "/" to insert a checklist, heading, table, quote, code block or divider. */
export const slashMenu = [slashField, slashKeys];

/* ==========================================================================
   Drag handles: a grip beside each list item (checklist, bullet, numbered) to move it
   with its sub-items, by mouse or touch
   ========================================================================== */

const LIST_ITEM = /^\s*([-*+]|\d+[.)])\s/;

const setDrop = StateEffect.define<{ line: number; place: 'before' | 'after' } | null>();

/** The line a dragged item would go before or after, marked with a line. */
const dropField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) {
      if (!e.is(setDrop)) continue;
      if (!e.value) return Decoration.none;
      const line = tr.state.doc.line(e.value.line + 1);
      return Decoration.set([Decoration.line({ class: 'cm-md-drop-' + e.value.place }).range(line.from)]);
    }
    return tr.docChanged ? Decoration.none : deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/** The source line (0-based) and list item under the pointer, if it's a list item. */
function itemAt(view: EditorView, y: number): { line: number; place: 'before' | 'after' } | null {
  const block = view.lineBlockAtHeight(y - view.documentTop);
  const line = view.state.doc.lineAt(block.from);
  if (!LIST_ITEM.test(line.text)) return null;
  const mid = view.documentTop + block.top + block.height / 2;
  return { line: line.number - 1, place: y < mid ? 'before' : 'after' };
}

class GripMarker extends GutterMarker {
  toDOM(view: EditorView) {
    const grip = document.createElement('div');
    grip.className = 'cm-md-linegrip';
    grip.title = t('md.move');
    grip.textContent = '⠿';
    grip.addEventListener('pointerdown', (e) => {
      const from = itemAt(view, e.clientY);
      if (!from) return;
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      let target: { line: number; place: 'before' | 'after' } | null = null;
      const move = (ev: PointerEvent) => {
        const next = itemAt(view, ev.clientY);
        target = next && next.line !== from.line ? next : null;
        view.dispatch({ effects: setDrop.of(target) });
      };
      const up = () => {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', up);
        grip.removeEventListener('pointercancel', up);
        view.dispatch({ effects: setDrop.of(null) });
        if (!target) return;
        const doc = view.state.doc.toString();
        const next = moveListItem(doc, from.line, target.line, target.place);
        if (next !== doc) view.dispatch({ changes: { from: 0, to: doc.length, insert: next }, userEvent: 'move' });
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
      grip.addEventListener('pointercancel', up);
    });
    return grip;
  }
}
const grip = new GripMarker();

const gripGutter = gutter({
  class: 'cm-md-gripgutter',
  lineMarker: (view, line) => (LIST_ITEM.test(view.state.doc.lineAt(line.from).text) ? grip : null),
  lineMarkerChange: (u) => u.docChanged,
});

/** Grips beside list items to drag them (with their sub-items) to another place in the list. */
export const listDrag = [dropField, gripGutter];
