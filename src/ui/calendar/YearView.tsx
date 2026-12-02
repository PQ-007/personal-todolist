import { useRef } from 'react';
import { addDays, sameDay, startOfDay, ymd } from '../../domain/dates';
import { matchesFilter } from '../../domain/labels';
import { monthGrid, rangeDays } from '../../domain/views';
import { fmtDate, t } from '../../i18n';
import { planner, usePlanner } from '../../state/planner';
import { useNow } from '../common/hooks';
import { useSlideIn } from '../common/motion';
import { DayRing, tasksByDay } from './rings';

const MONTHS = Array.from({ length: 12 }, (_, m) => m);

/**
 * The whole year as twelve small months. Each day with tasks has a ring of colored arcs (one
 * per task, in its color), and a month's count of tasks sits by its name. Clicking a day
 * selects it (the sidebar lists it), double-clicking opens it in the day view, and a month's
 * name opens that month.
 */
export function YearView() {
  const { day, range, tasks, filter } = usePlanner();
  const today = startOfDay(useNow());
  const year = day.getFullYear();
  const to = addDays(range.from, range.days);
  const byDay = tasksByDay(
    tasks.filter((task) => matchesFilter(task, filter)),
    range.from,
    to,
  );
  const ref = useRef<HTMLDivElement>(null);
  useSlideIn(ref, year, ':scope > *');
  const weekdays = rangeDays({ from: monthGrid(new Date(year, 0, 1)).from, days: 7 });

  return (
    <div ref={ref} className="year" role="region" aria-label={t('year.label')}>
      {MONTHS.map((m) => {
        const first = new Date(year, m, 1);
        const cells = rangeDays(monthGrid(first));
        // Tasks on any day of the month, each counted once.
        const count = new Set(cells.filter((d) => d.getMonth() === m).flatMap((d) => (byDay.get(ymd(d)) ?? []).map((x) => x.id))).size;
        const name = fmtDate(first, { month: 'long' });
        return (
          <section key={m} className={'yr-month' + (today.getFullYear() === year && today.getMonth() === m ? ' current' : '')}>
            <button
              type="button"
              className="yr-name"
              title={t('year.openMonth', { month: name })}
              onClick={() => {
                planner.setDay(first);
                planner.setView('month');
              }}
            >
              <span>{name}</span>
              {count > 0 && <small>{t('year.tasks', { n: count })}</small>}
            </button>
            <div className="mini-grid" role="grid" aria-label={name}>
              {weekdays.map((d) => (
                <span key={ymd(d)} className={'mini-dow' + (d.getDay() % 6 === 0 ? ' weekend' : '')} aria-hidden="true">
                  {fmtDate(d, { weekday: 'narrow' })}
                </span>
              ))}
              {cells.map((d) => {
                if (d.getMonth() !== m) return <span key={ymd(d)} aria-hidden="true" />;
                const dayTasks = byDay.get(ymd(d));
                const label = fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' });
                return (
                  <button
                    key={ymd(d)}
                    type="button"
                    className={
                      'mini-day' +
                      (d.getDay() % 6 === 0 ? ' weekend' : '') +
                      (sameDay(d, today) ? ' today' : '') +
                      (sameDay(d, day) ? ' sel' : '') +
                      (dayTasks ? ' busy' : '') +
                      (d < today ? ' past' : '')
                    }
                    aria-label={dayTasks ? `${label}, ${t('year.tasks', { n: dayTasks.length })}` : label}
                    title={dayTasks?.map((x) => x.title).join('\n')}
                    aria-pressed={sameDay(d, day)}
                    onClick={() => planner.setDay(d)}
                    onDoubleClick={() => {
                      planner.setDay(d);
                      planner.setView('day', 1);
                    }}
                  >
                    <span>
                      {d.getDate()}
                      <DayRing tasks={dayTasks} max={2} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
