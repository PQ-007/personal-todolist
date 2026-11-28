import { Fragment, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import type { Align, Block, Inline, ListItem, TableRow } from '../../domain/markdown/parse';
import { cellText, parseMarkdown } from '../../domain/markdown/parse';
import { addTableRow, deleteTableRow, moveTableRow, setTableCell } from '../../domain/markdown/tables';
import { t } from '../../i18n';
import { Icon } from '../common/Icon';
import { isImeKey } from '../common/ime';

type Place = 'before' | 'after';
type Table = Extract<Block, { t: 'table' }>;
const MIME = 'application/x-md-item';
/** A cell holding only a checkbox, which is shown as one and can be ticked. */
const CHECK_CELL = /^\[( |x|X)\]$/;

interface Props {
  source: string;
  onToggle?: (line: number) => void;
  /** Reordering list items: move the item on line `from` before or after the one on line `to`. */
  onMove?: (from: number, to: number, place: Place) => void;
  /** Editing in place (table cells and rows): the whole new source. Without it tables are read-only. */
  onEdit?: (source: string) => void;
}

/** What is being dragged: a source line, and the group it may be dropped in (the list items, or one table's rows). */
interface Drag {
  line: number;
  group: string;
}

/**
 * Renders markdown as React elements. Text is never interpreted as HTML.
 *
 * With `onMove` and `onEdit`, list items and table rows can be reordered: drag them anywhere on
 * the row (with a mouse), drag the grip (by touch), or focus the grip and use ↑ ↓. Table cells
 * are edited by clicking them; Enter or Tab saves, Escape cancels.
 */
export function MarkdownView({ source, onToggle, onMove, onEdit }: Props) {
  const blocks = parseMarkdown(source);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [drop, setDrop] = useState<{ line: number; place: Place } | null>(null);
  const [editing, setEditing] = useState<{ line: number; col: number } | null>(null);

  const endDrag = () => {
    setDrag(null);
    setDrop(null);
  };
  const edit = onEdit && ((fn: (md: string) => string) => onEdit(fn(source)));

  /** Moves the dragged line next to `to`, as its group does it. */
  const move = (d: Drag, to: number, place: Place) => {
    if (d.line === to) return;
    if (d.group === 'list') onMove?.(d.line, to, place);
    else edit?.((md) => moveTableRow(md, d.line, to, place));
  };

  const placeAt = (el: Element, y: number): Place => {
    const r = el.getBoundingClientRect();
    return y < r.top + r.height / 2 ? 'before' : 'after';
  };

  /**
   * Makes the element on `line` sortable within `group`; `prev`/`next` are its neighbours for
   * the arrow keys. Returns the row's class, its grip and its drag props.
   */
  const sortable = (line: number, group: string, prev: number | null, next: number | null) => {
    const className = (drag?.line === line ? ' dragging' : '') + (drop?.line === line && drag?.line !== line ? ' drop-' + drop.place : '');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const other = e.key === 'ArrowUp' ? prev : next;
      if (other != null) move({ line, group }, other, e.key === 'ArrowUp' ? 'before' : 'after');
    };
    // Touch: the grip follows the finger (HTML drag and drop doesn't work by touch everywhere).
    const onPointerDown = (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({ line, group });
    };
    const onPointerMove = (e: PointerEvent<HTMLElement>) => {
      if (drag?.line !== line || e.pointerType === 'mouse') return;
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-sort-line]');
      if (!el || el.dataset.sortGroup !== group) return;
      const to = Number(el.dataset.sortLine);
      const place = placeAt(el, e.clientY);
      if (drop?.line !== to || drop.place !== place) setDrop({ line: to, place });
    };
    const onPointerUp = (e: PointerEvent<HTMLElement>) => {
      if (drag?.line !== line || e.pointerType === 'mouse') return;
      if (drop) move({ line, group }, drop.line, drop.place);
      endDrag();
    };
    return {
      className,
      handle: (
        <button
          type="button"
          className="md-grip"
          aria-label={t(group === 'list' ? 'md.move' : 'md.moveRow')}
          title={t(group === 'list' ? 'md.move' : 'md.moveRow')}
          onKeyDown={onKey}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={endDrag}
        >
          <Icon name="grip" size={14} />
        </button>
      ),
      props: {
        'data-sort-line': line,
        'data-sort-group': group,
        draggable: editing?.line !== line,
        onDragStart: (e: DragEvent) => {
          e.stopPropagation();
          e.dataTransfer.setData(MIME, String(line));
          e.dataTransfer.effectAllowed = 'move';
          setDrag({ line, group });
        },
        onDragOver: (e: DragEvent<HTMLElement>) => {
          if (drag?.group !== group) return;
          e.preventDefault();
          e.stopPropagation();
          const place = placeAt(e.currentTarget, e.clientY);
          if (drop?.line !== line || drop.place !== place) setDrop({ line, place });
        },
        onDrop: (e: DragEvent) => {
          if (drag?.group !== group) return;
          e.preventDefault();
          e.stopPropagation();
          if (drop) move(drag, drop.line, drop.place);
          endDrag();
        },
        onDragEnd: endDrag,
      },
    };
  };

  /** Keys for list items: the neighbouring item at the same level, within its parent. */
  const siblings = (it: ListItem, list: ListItem[], dir: -1 | 1) => {
    const i = list.indexOf(it);
    for (let j = i + dir; j >= 0 && j < list.length; j += dir) {
      if (list[j]!.indent < it.indent) return null;
      if (list[j]!.indent === it.indent) return list[j]!.line;
    }
    return null;
  };

  const renderTable = (b: Table, key: number) => {
    const group = 'table-' + b.head.line;
    const cols = b.head.raw.length;
    const sorting = !!edit;

    const commit = (line: number, col: number, value: string, then?: { line: number; col: number } | null) => {
      edit?.((md) => setTableCell(md, line, col, value));
      setEditing(then ?? null);
    };
    /** The cell after (or before) one, row by row, for Tab and Shift+Tab. */
    const neighbour = (line: number, col: number, dir: 1 | -1) => {
      const all = [b.head, ...b.rows];
      const r = all.findIndex((x) => x.line === line);
      const c = col + dir;
      if (c >= 0 && c < cols) return { line, col: c };
      const row = all[r + dir];
      return row ? { line: row.line, col: dir > 0 ? 0 : cols - 1 } : null;
    };

    const cell = (row: TableRow, col: number, head: boolean) => {
      const Tag = head ? 'th' : 'td';
      const raw = row.raw[col] ?? '';
      const align = b.align[col];
      const style: CSSProperties | undefined = align ? { textAlign: align as Exclude<Align, null> } : undefined;
      if (editing?.line === row.line && editing.col === col) {
        return (
          <Tag key={col} style={style} className="md-editing">
            <input
              className="md-cell-input"
              defaultValue={cellText(raw)}
              autoFocus
              aria-label={t('md.editCell')}
              onFocus={(e) => e.currentTarget.select()}
              // Every way out saves through blur, once: Enter and Tab say where to go next, Escape cancels.
              onBlur={(e) => {
                const { next, cancel } = e.currentTarget.dataset;
                if (cancel) setEditing(null);
                else commit(row.line, col, e.currentTarget.value, next ? (JSON.parse(next) as { line: number; col: number }) : null);
              }}
              onKeyDown={(e) => {
                if (isImeKey(e)) return;
                if (e.key === 'Enter' || e.key === 'Tab') {
                  e.preventDefault();
                  e.stopPropagation();
                  const next = e.key === 'Tab' && neighbour(row.line, col, e.shiftKey ? -1 : 1);
                  if (next) e.currentTarget.dataset.next = JSON.stringify(next);
                  e.currentTarget.blur();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  e.currentTarget.dataset.cancel = '1';
                  e.currentTarget.blur();
                }
              }}
            />
          </Tag>
        );
      }
      const check = CHECK_CELL.exec(raw);
      if (check && !head) {
        const done = check[1] !== ' ';
        return (
          <Tag key={col} style={style} className="md-checkcell">
            <input type="checkbox" checked={done} disabled={!edit} onChange={() => edit?.((md) => setTableCell(md, row.line, col, done ? '[ ]' : '[x]'))} />
          </Tag>
        );
      }
      return (
        <Tag
          key={col}
          style={style}
          className={edit ? 'md-cell' : undefined}
          title={edit ? t('md.editCell') : undefined}
          tabIndex={edit ? 0 : undefined}
          onClick={edit ? (e) => !(e.target as Element).closest('a') && setEditing({ line: row.line, col }) : undefined}
          onKeyDown={
            edit
              ? (e) => {
                  if (e.key === 'Enter' && e.target === e.currentTarget) {
                    e.preventDefault();
                    setEditing({ line: row.line, col });
                  }
                }
              : undefined
          }
        >
          {inline(row.cells[col] ?? [])}
        </Tag>
      );
    };

    return (
      <div key={key} className="md-table-wrap">
        <table className={'md-table' + (sorting ? ' sorting' : '')}>
          <thead>
            <tr>
              {sorting && <th className="md-gripcol" aria-hidden="true" />}
              {b.head.raw.map((_, c) => cell(b.head, c, true))}
              {sorting && <th className="md-actcol" aria-hidden="true" />}
            </tr>
          </thead>
          <tbody>
            {b.rows.map((row, i) => {
              const s = sorting ? sortable(row.line, group, b.rows[i - 1]?.line ?? null, b.rows[i + 1]?.line ?? null) : null;
              // A row with a ticked checkbox cell is done, and crossed out like a done checklist item.
              const done = row.raw.some((r) => /^\[[xX]\]$/.test(r));
              return (
                <tr key={row.line} className={((done ? 'done ' : '') + (s?.className ?? '')).trim() || undefined} {...s?.props}>
                  {s && <td className="md-gripcol">{s.handle}</td>}
                  {row.raw.map((_, c) => cell(row, c, false))}
                  {sorting && (
                    <td className="md-actcol">
                      <button
                        type="button"
                        className="md-rowdel"
                        aria-label={t('md.deleteRow')}
                        title={t('md.deleteRow')}
                        onClick={() => edit?.((md) => deleteTableRow(md, row.line))}
                      >
                        <Icon name="x" size={13} />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {edit && (
          <button
            type="button"
            className="md-addrow"
            onClick={() => {
              const after = b.rows.at(-1)?.line ?? b.head.line + 1;
              edit((md) => addTableRow(md, after, cols));
              setEditing({ line: after + 1, col: 0 });
            }}
          >
            <Icon name="plus" size={13} />
            {t('md.addRow')}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className={'md' + (onMove ? ' md-sortable' : '')}>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'heading': {
            const H = `h${b.level}` as const;
            return <H key={i}>{inline(b.c)}</H>;
          }
          case 'para':
            return <p key={i}>{lines(b.lines)}</p>;
          case 'quote':
            return <blockquote key={i}>{lines(b.lines)}</blockquote>;
          case 'code':
            return (
              <pre key={i}>
                <code>{b.v}</code>
              </pre>
            );
          case 'hr':
            return <hr key={i} />;
          case 'table':
            return renderTable(b, i);
          case 'list': {
            const L = b.ordered ? 'ol' : 'ul';
            return (
              <L key={i}>
                {b.items.map((it, j) => {
                  const s = onMove
                    ? sortable(it.line, 'list', siblings(it, b.items, -1), siblings(it, b.items, 1))
                    : { className: '', handle: null, props: {} };
                  const cls = onMove ? ' sortable' + s.className : '';
                  return it.task ? (
                    <li key={j} className={'task' + (it.task.done ? ' done' : '') + cls} style={{ marginLeft: `${it.indent * 1.1 - 1.25}em` }} {...s.props}>
                      {s.handle}
                      <label>
                        <input type="checkbox" checked={it.task.done} disabled={!onToggle} onChange={() => onToggle?.(it.task!.line)} />
                        <span>{inline(it.content)}</span>
                      </label>
                    </li>
                  ) : (
                    <li key={j} className={cls.trim() || undefined} style={{ marginLeft: `${it.indent * 1.1}em` }} {...s.props}>
                      {s.handle}
                      {inline(it.content)}
                    </li>
                  );
                })}
              </L>
            );
          }
        }
      })}
    </div>
  );
}

const lines = (ls: Inline[][]) =>
  ls.map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {inline(l)}
    </Fragment>
  ));

function inline(nodes: Inline[]): ReactNode {
  return nodes.map((n, i) => {
    switch (n.t) {
      case 'text':
        return <Fragment key={i}>{n.v}</Fragment>;
      case 'code':
        return <code key={i}>{n.v}</code>;
      case 'strong':
        return <strong key={i}>{inline(n.c)}</strong>;
      case 'em':
        return <em key={i}>{inline(n.c)}</em>;
      case 'del':
        return <del key={i}>{inline(n.c)}</del>;
      case 'link':
        return (
          <a key={i} href={n.href} target="_blank" rel="noopener noreferrer">
            {inline(n.c)}
          </a>
        );
    }
  });
}
