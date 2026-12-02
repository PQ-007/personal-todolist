import { useEffect, useRef, useState } from 'react';
import { addDays, sameDay, startOfDay, ymd } from '../../domain/dates';
import { matchesFilter } from '../../domain/labels';
import type { Task } from '../../domain/types';
import { addMonths, monthGrid, rangeDays } from '../../domain/views';
import { fmtDate, t } from '../../i18n';
import { planner, usePlanner } from '../../state/planner';
import { useNow } from '../common/hooks';
import { DayRing, tasksByDay } from './rings';
import { Icon } from '../common/Icon';
import { Glider, useSlideIn } from '../common/motion';

/**
 * A small month calendar: today is filled, the selected day is shaded, the days on screen sit
 * on a band, and a ring of colored arcs (one per task, in its color) marks days that have
 * tasks. Clicking a date selects it; the arrows browse months without moving the main view.
 */
export function MiniCalendar() {
  const { day, range, tasks, filter, settings } = usePlanner();
  const today = startOfDay(useNow());
  const [month, setMonth] = useState(() => new Date(day.getFullYear(), day.getMonth(), 1));
  const [shownFor, setShownFor] = useState(ymd(day));
  /** Tasks of the browsed month, looked up separately because only the days on screen are loaded. */
  const [monthTasks, setMonthTasks] = useState<{ key: string; tasks: Task[] }>({ key: '', tasks: [] });

  // When the selected day changes, show its month again (even after browsing elsewhere).
  if (shownFor !== ymd(day)) {
    setShownFor(ymd(day));
    setMonth(new Date(day.getFullYear(), day.getMonth(), 1));
  }

  const grid = monthGrid(month);
  const gridEnd = addDays(grid.from, grid.days);
  const key = `${settings.mode}:${ymd(grid.from)}`;
  useEffect(() => {
    let live = true;
    void planner.peek(grid.from, gridEnd).then((found) => live && setMonthTasks({ key, tasks: found }));
    return () => {
      live = false;
    };
    // One lookup per month browsed (`key` covers the grid and the data source). Days on screen
    // use the live tasks, so edits show at once without asking Google again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const cells = rangeDays(grid);
  const shownEnd = addDays(range.from, range.days);
  // The band marks several days on screen; a single day is already marked by the selection, and
  // the year view would band every day.
  const shown = (d: Date) => range.days > 1 && range.days <= 42 && d >= range.from && d < shownEnd;
  // Days on screen use the live tasks (they reflect edits at once); the rest come from the lookup.
  const inRange = (task: Task) => task.start < shownEnd && task.end > range.from;
  const known = (monthTasks.key === key ? monthTasks.tasks : []).filter((task) => !inRange(task));
  const byDay = tasksByDay([...known, ...tasks].filter((task) => matchesFilter(task, filter)), grid.from, gridEnd);
  const weekdays = cells.slice(0, 7);

  // A month page slides in from the side it comes from.
  const gridRef = useRef<HTMLDivElement>(null);
  useSlideIn(gridRef, month.getTime());

  return (
    <section className="mini" aria-label={t('mini.label')}>
      <div className="mini-head">
        <h2>{fmtDate(month, { year: 'numeric', month: 'long' })}</h2>
        <button type="button" className="iconbtn" aria-label={t('mini.prevMonth')} title={t('mini.prevMonth')} onClick={() => setMonth(addMonths(month, -1))}>
          <Icon name="chevron-left" size={16} />
        </button>
        <button type="button" className="iconbtn" aria-label={t('mini.nextMonth')} title={t('mini.nextMonth')} onClick={() => setMonth(addMonths(month, 1))}>
          <Icon name="chevron-right" size={16} />
        </button>
      </div>
      <div ref={gridRef} className="mini-grid" role="grid">
        <Glider target=":scope > .mini-day.sel > span" />
        {weekdays.map((d) => (
          <span key={ymd(d)} className={'mini-dow' + (d.getDay() % 6 === 0 ? ' weekend' : '')} aria-hidden="true">
            {fmtDate(d, { weekday: 'narrow' })}
          </span>
        ))}
        {cells.map((d) => {
          const inShown = shown(d);
          const dayTasks = byDay.get(ymd(d));
          const label = fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' });
          return (
            <button
              key={ymd(d)}
              type="button"
              className={
                'mini-day' +
                (d.getMonth() !== month.getMonth() ? ' out' : '') +
                (d.getDay() % 6 === 0 ? ' weekend' : '') +
                (inShown ? ' shown' : '') +
                (inShown && !shown(addDays(d, -1)) ? ' first' : '') +
                (inShown && !shown(addDays(d, 1)) ? ' last' : '') +
                (sameDay(d, today) ? ' today' : '') +
                (sameDay(d, day) ? ' sel' : '') +
                (dayTasks ? ' busy' : '') +
                (d < today ? ' past' : '')
              }
              aria-label={dayTasks ? `${label}, ${t('year.tasks', { n: dayTasks.length })}` : label}
              aria-current={sameDay(d, today) ? 'date' : undefined}
              aria-pressed={sameDay(d, day)}
              onClick={() => planner.setDay(d)}
            >
              <span>
                {d.getDate()}
                {d.getMonth() === month.getMonth() && <DayRing tasks={dayTasks} max={2} />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
