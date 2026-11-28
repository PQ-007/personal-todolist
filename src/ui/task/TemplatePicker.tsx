import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { colorOf } from '../../domain/colors';
import { fmtDuration, t } from '../../i18n';
import { planner, usePlanner, type Template } from '../../state/planner';
import { categoryName } from '../common/category';
import { Icon } from '../common/Icon';
import { isImeKey } from '../common/ime';

const EDGE = 8;

/**
 * Picking a template for the task being written: a search box, then the templates grouped by
 * category as a grid of small cards (color, name, length). Arrow keys move, Enter applies,
 * Escape closes. Below: save the task as a template, or bring back the examples.
 */
export function TemplatePicker({
  anchor,
  canSave,
  onApply,
  onSave,
  onClose,
}: {
  anchor: DOMRect;
  canSave: boolean;
  onApply: (tpl: Template) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  const { templates, categories } = usePlanner();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: anchor.left, top: anchor.bottom + 6 });

  // Below the button when it fits, else above it; always inside the window.
  useLayoutEffect(() => {
    const r = ref.current!.getBoundingClientRect();
    const below = anchor.bottom + 6;
    const top = below + r.height <= innerHeight - EDGE ? below : Math.max(EDGE, anchor.top - 6 - r.height);
    setPos({ left: Math.max(EDGE, Math.min(anchor.left, innerWidth - r.width - EDGE)), top });
  }, [anchor]);

  useEffect(() => {
    // A click elsewhere closes it (the button that opened it toggles it instead).
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element;
      if (!ref.current?.contains(el) && !el.closest('[aria-haspopup=dialog][aria-expanded=true]')) onClose();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [onClose]);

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

  const pick = (tpl: Template) => {
    onApply(tpl);
    onClose();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (isImeKey(e)) return;
    // Two cards to a row.
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 };
    if (e.key in moves && flat.length) {
      e.preventDefault();
      setActive(Math.max(0, Math.min(flat.length - 1, current + moves[e.key]!)));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flat[current]) pick(flat[current]!);
    } else if (e.key === 'Escape') {
      // Closes the picker only, not the dialog under it.
      e.preventDefault();
      e.stopPropagation();
      onClose();
    }
  };

  return (
    <div ref={ref} className="tplpick" role="dialog" aria-label={t('tpl.title')} style={pos} onKeyDown={onKeyDown}>
      <label className="tplpick-search">
        <Icon name="search" size={16} />
        <input
          type="text"
          value={query}
          placeholder={t('tpl.search')}
          aria-label={t('tpl.search')}
          autoFocus
          autoComplete="off"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
        />
      </label>
      <div className="tplpick-body">
        {groups.length ? (
          groups.map((g) => (
            <section key={g.key || 'none'} className="tplpick-group">
              <h3>{g.name}</h3>
              <ul role="listbox" aria-label={g.name}>
                {g.items.map((tpl) => {
                  const i = flat.indexOf(tpl);
                  return (
                    <li key={tpl.id} role="option" aria-selected={i === current} className={'tplpick-card' + (i === current ? ' on' : '')} style={{ '--c': colorOf(tpl.colorId) } as CSSProperties}>
                      <button type="button" className="tplpick-apply" onClick={() => pick(tpl)} onMouseEnter={() => setActive(i)}>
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
      <footer className="tplpick-foot">
        <button
          type="button"
          className="btn ghost"
          disabled={!canSave}
          onClick={() => {
            onSave();
            onClose();
          }}
        >
          <Icon name="plus" size={15} />
          {t('tpl.save')}
        </button>
        {planner.missingExampleTemplates() > 0 && (
          <button type="button" className="btn ghost" onClick={() => planner.addExampleTemplates()}>
            <Icon name="template" size={15} />
            {t('tpl.examples')}
          </button>
        )}
      </footer>
    </div>
  );
}
