import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { colorOf } from '../../domain/colors';
import { fmtDuration, t } from '../../i18n';
import { planner, usePlanner, type Template } from '../../state/planner';
import { categoryName } from '../common/category';
import { Icon } from '../common/Icon';
import { isImeKey } from '../common/ime';

/**
 * A search box over the templates grouped by category, as a grid of small cards (color, name,
 * length). Arrow keys move, Enter picks. `onEscape` handles Escape (left to the dialog when unset).
 * Used by the templates popover and by the first step of a new task.
 */
export function TemplateGrid({ onPick, onEscape, before }: { onPick: (tpl: Template) => void; onEscape?: () => void; before?: ReactNode }) {
  const { templates, categories } = usePlanner();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Search is focused once whatever opened it (a dialog's showModal moves focus) is done; not on
  // touch screens, where the keyboard would cover the cards.
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  const q = query.trim().toLocaleLowerCase();
  const matches = (tpl: Template) => !q || `${tpl.name} ${tpl.title}`.toLocaleLowerCase().includes(q);
  // Groups in the categories' order, then templates without one (or in a deleted category).
  const known = new Set(categories.map((c) => c.id));
  const groups = [
    ...categories.map((c) => ({ key: c.id, name: categoryName(c), items: templates.filter((tpl) => tpl.label === c.id && matches(tpl)) })),
    { key: '', name: t('label.none'), items: templates.filter((tpl) => (!tpl.label || !known.has(tpl.label)) && matches(tpl)) },
  ].filter((g) => g.items.length);
  const flat = groups.flatMap((g) => g.items);
  const current = Math.min(active, flat.length - 1);

  const onKeyDown = (e: KeyboardEvent) => {
    if (isImeKey(e)) return;
    // Up and down move by a row, as many cards as the grid shows across (it depends on the width).
    const ul = rootRef.current?.querySelector('.tplpick-group ul');
    const cols = ul ? getComputedStyle(ul).gridTemplateColumns.split(' ').filter(Boolean).length || 1 : 2;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    if (e.key in moves && flat.length) {
      e.preventDefault();
      setActive(Math.max(0, Math.min(flat.length - 1, current + moves[e.key]!)));
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (flat[current]) onPick(flat[current]!);
    } else if (e.key === 'Escape' && onEscape) {
      e.preventDefault();
      e.stopPropagation();
      onEscape();
    }
  };

  return (
    <div ref={rootRef} className="tplgrid" onKeyDown={onKeyDown}>
      <label className="tplpick-search">
        <Icon name="search" size={16} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={t('tpl.search')}
          aria-label={t('tpl.search')}
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
        />
      </label>
      <div className="tplpick-body">
        {before}
        {groups.length ? (
          groups.map((g) => (
            <section key={g.key || 'none'} className="tplpick-group">
              <h3>{g.name}</h3>
              <ul role="listbox" aria-label={g.name}>
                {g.items.map((tpl) => {
                  const i = flat.indexOf(tpl);
                  return (
                    <li key={tpl.id} role="option" aria-selected={i === current} className={'tplpick-card' + (i === current ? ' on' : '')} style={{ '--c': colorOf(tpl.colorId) } as CSSProperties}>
                      <button type="button" className="tplpick-apply" onClick={() => onPick(tpl)} onMouseEnter={() => setActive(i)}>
                        <i className="tplpick-dot" aria-hidden="true" />
                        <span className="tplpick-name">{tpl.name}</span>
                        {tpl.minutes ? <span className="tplpick-len">{fmtDuration(tpl.minutes)}</span> : null}
                      </button>
                      <button
                        type="button"
                        className="tplpick-del"
                        aria-label={t('tpl.deleteOne')}
                        title={t('tpl.deleteOne')}
                        tabIndex={-1}
                        onClick={() => planner.removeTemplate(tpl.id)}
                      >
                        <Icon name="x" size={12} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        ) : (
          <p className="tplpick-empty">{t(templates.length ? 'tpl.noMatch' : 'tpl.empty')}</p>
        )}
      </div>
    </div>
  );
}
