import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { colorOf, colorVars } from '../../domain/colors';
import { itemFromTemplate } from '../../domain/stack';
import { fmtDate, fmtDuration, t } from '../../i18n';
import { planner, usePlanner, type Routine, type RoutineItem, type Template } from '../../state/planner';
import type { MenuState } from '../common/ContextMenu';
import { STACK_MIME, stackDrag } from '../common/dnd';
import { Icon } from '../common/Icon';
import { RoutineDialog } from './RoutineDialog';

const dayName = (d: Date) => fmtDate(d, { month: 'short', day: 'numeric', weekday: 'short' });

/**
 * Templates and routines, beside the calendar. A template is dragged onto the calendar (or
 * added to the selected day from its menu); a routine is applied to the selected day, and the
 * selected day can be saved as a new routine.
 */
export function LibraryPanel({ onMenu }: { onMenu: (menu: MenuState) => void }) {
  const { templates, routines, day } = usePlanner();
  const [saving, setSaving] = useState<RoutineItem[] | null>(null);
  const when = dayName(day);

  /** A menu at the pointer, or under the element when opened from the keyboard. */
  const menuAt = (e: MouseEvent | KeyboardEvent, label: string, items: MenuState['items']) => {
    e.preventDefault();
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    const pointer = 'clientX' in e && (e.clientX || e.clientY);
    onMenu({ x: pointer ? e.clientX : r.left, y: pointer ? e.clientY : r.bottom, label, items });
  };
  const templateMenu = (e: MouseEvent | KeyboardEvent, tpl: Template) =>
    menuAt(e, tpl.name, [
      { label: t('tpl.addTo', { day: when }), icon: 'plus', onSelect: () => void planner.placeTemplateOn(tpl, day) },
      { kind: 'separator' },
      { label: t('menu.delete'), icon: 'trash', danger: true, onSelect: () => planner.removeTemplate(tpl.id) },
    ]);
  const routineMenu = (e: MouseEvent | KeyboardEvent, r: Routine) =>
    menuAt(e, r.name, [
      { label: t('routine.apply', { day: when }), icon: 'plus', onSelect: () => void planner.applyRoutine(r, day) },
      { kind: 'separator' },
      { label: t('routine.delete'), icon: 'trash', danger: true, onSelect: () => planner.removeRoutine(r.id) },
    ]);

  const saveDay = async () => {
    const items = await planner.routineItemsFrom(day);
    if (!items) return;
    if (!items.length) planner.toast(t('routine.nothing', { day: when }));
    else setSaving(items);
  };

  return (
    <div className="lib">
      <section className="lib-sec" aria-labelledby="lib-tpl-h">
        <h2 id="lib-tpl-h">{t('tpl.title')}</h2>
        {templates.length ? (
          <ul className="lib-list">
            {templates.map((tpl) => (
              <li
                key={tpl.id}
                className="lib-tpl"
                style={colorVars(tpl.colorId) as CSSProperties}
                draggable
                tabIndex={0}
                title={t('tpl.dragHint')}
                onDragStart={(e) => {
                  stackDrag.item = itemFromTemplate(tpl, 'tpl:' + tpl.id);
                  stackDrag.template = tpl;
                  e.dataTransfer.setData(STACK_MIME, tpl.id);
                  e.dataTransfer.setData('text/plain', tpl.title || tpl.name);
                  e.dataTransfer.effectAllowed = 'copyMove';
                  e.currentTarget.classList.add('dragging');
                }}
                onDragEnd={(e) => {
                  stackDrag.item = null;
                  stackDrag.template = null;
                  e.currentTarget.classList.remove('dragging');
                }}
                onClick={(e) => templateMenu(e, tpl)}
                onContextMenu={(e) => templateMenu(e, tpl)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') templateMenu(e, tpl);
                }}
              >
                <span className="lib-grip" aria-hidden="true">
                  <Icon name="grip" size={14} />
                </span>
                <span className="lib-name">{tpl.name}</span>
                {tpl.minutes ? <span className="lib-len">{fmtDuration(tpl.minutes)}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="lib-empty">{t('tpl.empty')}</p>
        )}
        {planner.missingExampleTemplates() > 0 && (
          <button type="button" className="linkbtn lib-more" onClick={() => planner.addExampleTemplates()}>
            {t('tpl.examples')}
          </button>
        )}
      </section>

      <section className="lib-sec" aria-labelledby="lib-rt-h">
        <h2 id="lib-rt-h">{t('routine.title')}</h2>
        <p className="lib-hint">{t('routine.hint')}</p>
        <ul className="lib-list">
          {routines.map((r) => (
            <li key={r.id} className="lib-rt" onContextMenu={(e) => routineMenu(e, r)}>
              <div className="lib-rt-head">
                <b>{r.name}</b>
                <span className="lib-len">{t('routine.events', { n: r.items.length })}</span>
                <button type="button" className="iconbtn" aria-label={t('more.menu')} title={t('more.menu')} onClick={(e) => routineMenu(e, r)}>
                  <Icon name="more" size={16} />
                </button>
              </div>
              <ol className="lib-rt-items">
                {r.items.map((i, n) => (
                  <li key={n} style={{ '--c': colorOf(i.colorId) } as CSSProperties}>
                    <span className="lib-time">{i.time}</span>
                    <span className="lib-name">{i.title}</span>
                  </li>
                ))}
              </ol>
              <button type="button" className="btn lib-apply" onClick={() => void planner.applyRoutine(r, day)}>
                <Icon name="plus" size={15} />
                {t('routine.apply', { day: when })}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn ghost lib-save" onClick={() => void saveDay()}>
          <Icon name="template" size={16} />
          {t('routine.saveDay', { day: when })}
        </button>
      </section>
      {saving && <RoutineDialog items={saving} onClose={() => setSaving(null)} />}
    </div>
  );
}
