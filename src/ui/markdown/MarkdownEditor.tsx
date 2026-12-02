import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { markdownKeymap, markdownLanguage } from '@codemirror/lang-markdown';
import { LanguageSupport } from '@codemirror/language';
import { EditorState, Prec, Transaction } from '@codemirror/state';
import { EditorView, keymap, placeholder } from '@codemirror/view';
import { useEffect, useRef } from 'react';
import { insertLinePrefix, wrapSelection, type Edit } from '../../domain/editing';
import { parseMarkdown } from '../../domain/markdown/parse';
import { insertTable } from '../../domain/markdown/tables';
import { t, type MsgKey } from '../../i18n';
import { Icon, type IconName } from '../common/Icon';
import { listDrag, slashMenu } from './editorExtras';
import { livePreview } from './livePreview';

/** The formatting buttons, as icons (their names show as tooltips). */
const TOOLS: { icon: IconName; label: MsgKey; make: (doc: string, from: number, to: number) => Edit }[] = [
  { icon: 'checklist', label: 'md.checklist', make: (doc, from) => insertLinePrefix(doc, from, '- [ ] ') },
  { icon: 'bullets', label: 'md.bullet', make: (doc, from) => insertLinePrefix(doc, from, '- ') },
  { icon: 'heading', label: 'md.heading', make: (doc, from) => insertLinePrefix(doc, from, '## ') },
  { icon: 'bold', label: 'md.bold', make: (doc, from, to) => wrapSelection(doc, from, to, '**') },
  { icon: 'table', label: 'md.insertTable', make: (doc, from) => insertTable(doc, from, t('md.tableCol1'), t('md.tableCol2')) },
];

interface Props {
  value: string;
  onChange: (v: string) => void;
  /** Focus the notes when they first show, with the cursor at the end. */
  autoFocus?: boolean;
}

/**
 * Markdown notes with Obsidian-style live preview (see livePreview.ts), a small toolbar and
 * list continuation on Enter. CodeMirror keeps its own undo history and handles IME input.
 * Loaded lazily, so it's the default export.
 */
export default function MarkdownEditor({ value, onChange, autoFocus }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const changed = useRef(onChange);
  useEffect(() => {
    changed.current = onChange;
  });

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        extensions: [
          // Ctrl/⌘+Enter saves; let it reach the modal instead of inserting a line.
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => true }])),
          history(),
          // GFM without markdown()'s embedded HTML/CSS/JS parsers, which triple the bundle.
          new LanguageSupport(markdownLanguage),
          keymap.of([...markdownKeymap, ...defaultKeymap, ...historyKeymap]),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ id: 'm-desc', 'aria-label': t('md.label'), spellcheck: 'false' }),
          placeholder(t('md.placeholder')),
          livePreview,
          slashMenu,
          listDrag,
          EditorView.updateListener.of((u) => {
            if (u.docChanged && !u.transactions.some((tr) => tr.annotation(Transaction.remote))) changed.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
  }, []);

  // Text set from outside (first render, checkbox toggled elsewhere) isn't an undoable edit.
  // Unless you're typing in it, the cursor goes to the end, ready to add to the notes.
  // Notes ending in a table get a blank line and an empty one after it (shown, not saved until
  // typed in), so there's always a place below the table to write. The blank line matters: a
  // line right under a table counts as one of its rows.
  useEffect(() => {
    const v = view.current;
    const shown = parseMarkdown(value).at(-1)?.t === 'table' && !value.endsWith('\n\n') ? value.replace(/\n*$/, '') + '\n\n' : value;
    const doc = v?.state.doc.toString();
    if (!v || doc === value || doc === shown) return;
    v.dispatch({
      changes: { from: 0, to: v.state.doc.length, insert: shown },
      ...(v.hasFocus ? {} : { selection: { anchor: shown.length } }),
      annotations: [Transaction.remote.of(true), Transaction.addToHistory.of(false)],
    });
  }, [value]);

  // After the text is in (the effect above), so the cursor starts at its end.
  const focusFirst = useRef(autoFocus);
  useEffect(() => {
    if (focusFirst.current) view.current?.focus();
  }, []);

  const apply = (make: (doc: string, from: number, to: number) => Edit) => {
    const v = view.current;
    if (!v) return;
    const { from, to } = v.state.selection.main;
    const e = make(v.state.doc.toString(), from, to);
    v.dispatch({ changes: { from: e.from, to: e.to, insert: e.text }, selection: { anchor: e.caret }, userEvent: 'input', scrollIntoView: true });
    v.focus();
  };

  return (
    <>
      <div className="toolbar" role="toolbar" aria-label={t('md.toolbar')}>
        {TOOLS.map((tool) => (
          <button key={tool.icon} type="button" className="tool" aria-label={t(tool.label)} title={t(tool.label)} onClick={() => apply(tool.make)}>
            <Icon name={tool.icon} size={17} />
          </button>
        ))}
      </div>
      <div ref={host} className="mdedit" />
    </>
  );
}
