import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { colorOf, colorVars } from '../../domain/colors';
import { itemFromTemplate } from '../../domain/stack';
import { fmtDate, fmtDuration, t } from '../../i18n';
import { planner, usePlanner, type Routine, type RoutineItem, type Template } from '../../state/planner';
import type { MenuState } from '../common/ContextMenu';
import { STACK_MIME, stackDrag } from '../common/dnd';
import { categoryName } from '../common/category';
import { Icon } from '../common/Icon';
import { RoutineDialog, weekdayName } from './RoutineDialog';
import { TemplateDialog } from './TemplateDialog';

const dayName = (d: Date) => fmtDate(d, { month: 'short', day: 'numeric', weekday: 'short' });

/** Which template groups are open (by category id; '' for templates without one), kept across visits. */
const OPEN_KEY = 'planner_tpl_groups';
function loadOpen(): Set<string> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(OPEN_KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}
function saveOpen(open: Set<string>) {
  try {
    localStorage.setItem(OPEN_KEY, JSON.stringify([...open]));
  } catch {
    /* storage unavailable: remembered for this session only */
  }
}

/**
 * Templates or routines (`show`), beside the calendar. A template is dragged onto the calendar (or
 * added to the selected day from its menu) and opens its editor when clicked; a routine is applied to the selected day, and the
 * selected day can be saved as a new routine.
 */
export function LibraryPanel({ show, onMenu }: { show: 'templates' | 'routines'; onMenu: (menu: MenuState) => void }) {
  const { templates, routines, categories, day } = usePlanner();
  // Templates in a dropdown per category (in the categories' order), then those without one.
  const [open, setOpen] = useState(loadOpen);
  const toggleGroup = (key: string) => {
    const next = new Set(open);
    if (!next.delete(key)) next.add(key);
    setOpen(next);
    saveOpen(next);
  };
  const known = new Set(categories.map((c) => c.id));
  const groups = [
    ...categories.map((c) => ({ key: c.id as string, name: categoryName(c), colorId: c.colorId, items: templates.filter((tpl) => tpl.label === c.id) })),
    { key: '', name: t('label.none'), colorId: undefined, items: templates.filter((tpl) => !tpl.label || !known.has(tpl.label)) },
  ].filter((g) => g.items.length);
  /** The routine dialog: editing a routine, or a new one (from the selected day's events, or empty). */
  const [editing, setEditing] = useState<{ routine?: Routine; items?: RoutineItem[] } | null>(null);
  /** The template dialog: editing a template, or a new one (`{}`). */
  const [tplEditing, setTplEditing] = useState<{ template?: Template } | null>(null);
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
      { label: t('tpl.edit'), icon: 'edit', onSelect: () => setTplEditing({ template: tpl }) },
      { kind: 'separator' },
      { label: t('menu.delete'), icon: 'trash', danger: true, onSelect: () => planner.removeTemplate(tpl.id) },
    ]);
  const routineMenu = (e: MouseEvent | KeyboardEvent, r: Routine) =>
    menuAt(e, r.name, [
      { label: t('routine.apply', { day: when }), icon: 'plus', onSelect: () => void planner.applyRoutine(r, day) },
      { label: t('routine.applyWeek'), icon: 'week', onSelect: () => void planner.applyRoutineToWeek(r, day) },
      { label: t('routine.edit'), icon: 'edit', onSelect: () => setEditing({ routine: r }) },
      { kind: 'separator' },
      { label: t('routine.delete'), icon: 'trash', danger: true, onSelect: () => planner.removeRoutine(r.id) },
    ]);

  const saveDay = async () => {
    const items = await planner.routineItemsFrom(day);
    if (!items) return;
    if (!items.length) planner.toast(t('routine.nothing', { day: when }));
    else setEditing({ items });
  };

  return (
    <div className="lib">
      {show === 'templates' && (
      <section className="lib-sec" aria-labelledby="lib-tpl-h">
        <div className="lib-sec-head">
          <h2 id="lib-tpl-h">{t('tpl.title')}</h2>
          <button type="button" className="iconbtn" aria-label={t('tpl.new')} title={t('tpl.new')} onClick={() => setTplEditing({})}>
            <Icon name="plus" size={16} />
          </button>
        </div>
        {templates.length ? (
          <div className="lib-groups">
            {groups.map((g) => {
              const isOpen = open.has(g.key);
              return (
                <section key={g.key || 'none'} className={'lib-group' + (isOpen ? ' open' : '')}>
                  <button
                    type="button"
                    className="lib-group-head"
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(g.key)}
                  >
                    <Icon name="chevron-right" size={14} />
                    {g.colorId && <i className="lib-group-dot" style={{ '--c': colorOf(g.colorId) } as CSSProperties} aria-hidden="true" />}
                    <span className="lib-group-name">{g.name}</span>
                    <span className="lib-group-count">{g.items.length}</span>
                  </button>
                  {isOpen && (
                    <ul className="lib-list">
                      {g.items.map((tpl) => (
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
                          onClick={() => setTplEditing({ template: tpl })}
                          onContextMenu={(e) => templateMenu(e, tpl)}
                          onKeyDown={(e) => {
                            if (e.target !== e.currentTarget) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setTplEditing({ template: tpl });
                            }
                          }}
                        >
                          <span className="lib-grip" aria-hidden="true">
                            <Icon name="grip" size={14} />
                          </span>
                          <span className="lib-name">{tpl.name}</span>
                          {tpl.minutes ? <span className="lib-len">{fmtDuration(tpl.minutes)}</span> : null}
                          <button type="button" className="iconbtn lib-tpl-more" aria-label={t('more.menu')} title={t('more.menu')} onClick={(e) => templateMenu(e, tpl)}>
                            <Icon name="more" size={16} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <p className="lib-empty">{t('tpl.empty')}</p>
        )}
        {planner.missingExampleTemplates() > 0 && (
          <button type="button" className="linkbtn lib-more" onClick={() => planner.addExampleTemplates()}>
            {t('tpl.examples')}
          </button>
        )}
      </section>
      )}

      {show === 'routines' && (
      <section className="lib-sec" aria-labelledby="lib-rt-h">
        <div className="lib-sec-head">
          <h2 id="lib-rt-h">{t('routine.title')}</h2>
          <button type="button" className="iconbtn" aria-label={t('routine.newEmpty')} title={t('routine.newEmpty')} onClick={() => setEditing({})}>
            <Icon name="plus" size={16} />
          </button>
        </div>
        <p className="lib-hint">{t('routine.hint')}</p>
        <ul className="lib-list">
          {routines.map((r) => (
            <li key={r.id} className="lib-rt" onContextMenu={(e) => routineMenu(e, r)}>
              <div className="lib-rt-head">
                <button type="button" className="lib-rt-name" title={t('routine.edit')} onClick={() => setEditing({ routine: r })}>
                  {r.name}
                </button>
                <span className="lib-len">
                  {r.days?.length ? r.days.map((d) => weekdayName(d, 'narrow')).join(' ') : t('routine.events', { n: r.items.length })}
                </span>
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
              <div className="lib-apply-row">
                <button type="button" className="btn lib-apply" onClick={() => void planner.applyRoutine(r, day)}>
                  <Icon name="plus" size={15} />
                  {t('routine.apply', { day: when })}
                </button>
                {r.days?.length ? (
                  <button type="button" className="btn lib-apply" title={t('routine.applyWeek')} onClick={() => void planner.applyRoutineToWeek(r, day)}>
                    <Icon name="week" size={15} />
                    {t('routine.applyWeek')}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn ghost lib-save" onClick={() => void saveDay()}>
          <Icon name="template" size={16} />
          {t('routine.saveDay', { day: when })}
        </button>
      </section>
      )}
      {tplEditing && <TemplateDialog key={tplEditing.template?.id ?? 'new'} template={tplEditing.template} onClose={() => setTplEditing(null)} />}
      {editing && <RoutineDialog key={editing.routine?.id ?? 'new'} routine={editing.routine} items={editing.items} onClose={() => setEditing(null)} />}
    </div>
  );
}
