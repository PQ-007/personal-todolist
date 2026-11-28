import { useState, type CSSProperties, type MouseEvent } from 'react';
import { colorOf, colorOptions } from '../../domain/colors';
import { addMin, hm, withTime } from '../../domain/dates';
import { LENGTHS } from '../../domain/stack';
import { cleanDays } from '../../domain/routines';
import { fmtDate, fmtDuration, t } from '../../i18n';
import { planner, usePlanner, type Routine, type RoutineItem } from '../../state/planner';
import { categoryItems } from '../common/category';
import { ContextMenu, type MenuState } from '../common/ContextMenu';
import { Dialog } from '../common/Dialog';
import { Icon } from '../common/Icon';
import { isImeKey } from '../common/ime';
import { LabelTag } from '../common/LabelTag';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Weekdays (Date.getDay numbers), Monday first. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];
/** A weekday's name: Jan 4 2026 was a Sunday. */
export const weekdayName = (d: number, style: 'short' | 'long' | 'narrow') => fmtDate(new Date(2026, 0, 4 + d), { weekday: style });

/** The time `minutes` after "HH:MM", kept on the same day. */
function after(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const end = addMin(withTime(new Date(2000, 0, 1), h!, m!), minutes);
  return end.getDate() === 1 ? hm(end) : '23:00';
}

/** The lengths offered: the usual ones plus the item's own. */
const lengthsFor = (minutes: number) => [...new Set([...LENGTHS, minutes])].sort((a, b) => a - b);

/**
 * Creating or editing a routine: its name, and each event's start time, name, length, color
 * and category. Events can be added empty or from a template, and removed. They are kept in
 * time order when saved.
 */
export function RoutineDialog({ routine, items: initial, onClose }: { routine?: Routine; items?: RoutineItem[]; onClose: () => void }) {
  const { templates } = usePlanner();
  const [name, setName] = useState(routine?.name ?? '');
  const [items, setItems] = useState<RoutineItem[]>(() => routine?.items ?? initial ?? []);
  const [days, setDays] = useState<number[]>(() => routine?.days ?? []);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const valid = items.every((i) => TIME.test(i.time) && i.title.trim());
  const ok = !!name.trim() && items.length > 0 && valid;

  const change = (n: number, patch: Partial<RoutineItem>) => setItems((list) => list.map((x, k) => (k === n ? { ...x, ...patch } : x)));

  /** The next free time: after the last event, or 09:00. */
  const nextTime = () => {
    const last = [...items].sort((a, b) => a.time.localeCompare(b.time)).at(-1);
    return last && TIME.test(last.time) ? after(last.time, last.minutes) : '09:00';
  };

  const openAt = (e: MouseEvent<HTMLElement>, label: string, entries: MenuState['items']) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ x: r.left, y: r.bottom + 4, label, items: entries });
  };

  const lookMenu = (e: MouseEvent<HTMLElement>, n: number) =>
    openAt(e, t('routine.look'), [
      { kind: 'swatches', label: t('modal.color'), value: items[n]!.colorId, options: colorOptions(t), onSelect: (colorId) => change(n, { colorId }) },
      { kind: 'separator' },
      ...categoryItems(items[n]!.label, (patch) => change(n, patch)),
    ]);

  const addMenu = (e: MouseEvent<HTMLElement>) =>
    openAt(e, t('routine.addEvent'), [
      {
        label: t('routine.blank'),
        icon: 'plus',
        onSelect: () => setItems((list) => [...list, { time: nextTime(), minutes: 30, title: '', description: '', colorId: '9' }]),
      },
      ...(templates.length ? [{ kind: 'separator' as const }] : []),
      ...templates.map((tpl) => ({
        label: tpl.name,
        color: colorOf(tpl.colorId),
        hint: tpl.minutes ? fmtDuration(tpl.minutes) : undefined,
        onSelect: () =>
          setItems((list) => [
            ...list,
            { time: nextTime(), minutes: tpl.minutes ?? 60, title: tpl.title || tpl.name, description: tpl.description, colorId: tpl.colorId, label: tpl.label, tags: tpl.tags },
          ]),
      })),
    ]);

  const save = () => {
    if (!ok) return;
    const clean = items.map((i) => ({ ...i, title: i.title.trim() })).sort((a, b) => a.time.localeCompare(b.time));
    planner.saveRoutine(name.trim(), clean, cleanDays(days), routine?.id);
    onClose();
  };

  const title = t(routine ? 'routine.edit' : 'routine.newEmpty');
  return (
    <Dialog label={title} onRequestClose={onClose} className="rtdialog">
      <form
        className="rt"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <header className="st-head">
          <h2>{title}</h2>
          <button type="button" className="x" aria-label={t('modal.close')} onClick={onClose}>
            <Icon name="x" />
          </button>
        </header>
        <label className="st-field rt-name">
          <span>{t('routine.name')}</span>
          <input
            type="text"
            value={name}
            placeholder={t('routine.namePlaceholder')}
            autoFocus={!routine}
            autoComplete="off"
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isImeKey(e)) e.preventDefault();
            }}
          />
        </label>
        <div className="rt-days">
          <span className="rt-days-label">{t('routine.days')}</span>
          <div className="rt-days-row" role="group" aria-label={t('routine.days')}>
            {WEEK.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days.includes(d)}
                className={'rt-day' + (days.includes(d) ? ' on' : '')}
                title={weekdayName(d, 'long')}
                onClick={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])}
              >
                {weekdayName(d, 'short')}
              </button>
            ))}
          </div>
          <small>{t(days.length ? 'routine.daysHint' : 'routine.manual')}</small>
        </div>
        {items.length ? (
          <ol className="rt-items rt-edit">
            {items.map((i, n) => (
              <li key={n} style={{ '--c': colorOf(i.colorId) } as CSSProperties}>
                <button type="button" className="rt-look" aria-label={t('routine.look')} title={t('routine.look')} onClick={(e) => lookMenu(e, n)} />
                <input
                  type="time"
                  className="rt-time"
                  value={i.time}
                  aria-label={t('routine.time')}
                  aria-invalid={!TIME.test(i.time)}
                  required
                  onChange={(e) => change(n, { time: e.target.value })}
                />
                <span className="rt-title">
                  <input
                    type="text"
                    value={i.title}
                    placeholder={t('routine.eventTitle')}
                    aria-label={t('routine.eventTitle')}
                    aria-invalid={!i.title.trim()}
                    autoComplete="off"
                    autoFocus={!i.title && n === items.length - 1}
                    onChange={(e) => change(n, { title: e.target.value })}
                  />
                  {i.label && <LabelTag label={i.label} iconOnly />}
                </span>
                <select className="rt-len" value={i.minutes} aria-label={t('routine.length')} onChange={(e) => change(n, { minutes: Number(e.target.value) })}>
                  {lengthsFor(i.minutes).map((m) => (
                    <option key={m} value={m}>
                      {fmtDuration(m)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="iconbtn"
                  aria-label={t('routine.removeItem')}
                  title={t('routine.removeItem')}
                  onClick={() => setItems(items.filter((_, k) => k !== n))}
                >
                  <Icon name="x" size={14} />
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rt-empty">{t('routine.empty')}</p>
        )}
        <div className="rt-add">
          <button type="button" className="btn ghost" aria-haspopup="menu" onClick={addMenu}>
            <Icon name="plus" size={16} />
            {t('routine.addEvent')}
          </button>
        </div>
        <footer className="st-foot">
          {routine && (
            <button
              type="button"
              className="btn danger ghost rt-del"
              onClick={() => {
                planner.removeRoutine(routine.id);
                onClose();
              }}
            >
              {t('routine.delete')}
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>
            {t('modal.cancel')}
          </button>
          <button type="submit" className="btn primary" disabled={!ok}>
            {t('modal.save')}
          </button>
        </footer>
      </form>
      {menu && <ContextMenu menu={menu} onClose={() => setMenu(null)} />}
    </Dialog>
  );
}
