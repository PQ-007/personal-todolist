import { useEffect, useState, type CSSProperties } from 'react';
import { addDays, mondayOf, ymd } from '../../domain/dates';
import { goalProgress, weekReview, type GoalProgress } from '../../domain/review';
import type { Task } from '../../domain/types';
import { fmtDuration, t } from '../../i18n';
import { planner, usePlanner } from '../../state/planner';
import { categoryColor, categoryOf } from '../common/category';
import { Icon } from '../common/Icon';
import { LabelTag } from '../common/LabelTag';

/** Each goal: its category, a bar filling toward the goal, and "3h of 5h" (with a tick once met). */
export function GoalList({ rows }: { rows: GoalProgress[] }) {
  return (
    <ul className="goals">
      {rows.map((g) => {
        const c = categoryOf(g.label);
        const met = g.minutes >= g.goal;
        return (
          <li key={g.label} className={met ? 'met' : undefined} style={{ '--gc': c ? categoryColor(c) : 'var(--faint)' } as CSSProperties}>
            <span className="goal-name">
              <LabelTag label={g.label} />
            </span>
            <span className="goal-bar" role="progressbar" aria-valuemin={0} aria-valuemax={g.goal} aria-valuenow={Math.min(g.minutes, g.goal)}>
              <i style={{ width: `${Math.min(100, (g.minutes / g.goal) * 100)}%` }} />
            </span>
            <span className="goal-n">
              {met && <Icon name="check" size={13} />}
              {t('goal.of', { done: fmtDuration(g.minutes), goal: fmtDuration(g.goal) })}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The selected day's week against the categories' weekly goals, in the sidebar. Only shown when
 * some category has a goal. Uses the tasks on screen when they cover the week, else looks the
 * week up once (so it costs no extra calls in the week view).
 */
export function WeekGoals() {
  const { day, range, tasks, categories, settings } = usePlanner();
  const monday = mondayOf(day);
  const to = addDays(monday, 7);
  const onScreen = range.from <= monday && addDays(range.from, range.days) >= to;
  const hasGoals = categories.some((c) => c.goalMinutes);
  const key = `${settings.mode}:${ymd(monday)}`;
  const [looked, setLooked] = useState<{ key: string; tasks: Task[] } | null>(null);

  useEffect(() => {
    if (!hasGoals || onScreen) return;
    let live = true;
    void planner.peek(monday, to).then((found) => live && setLooked({ key, tasks: found }));
    return () => {
      live = false;
    };
    // `key` covers the week and the data source.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hasGoals, onScreen]);

  if (!hasGoals) return null;
  const weekTasks = onScreen ? tasks : looked?.key === key ? looked.tasks : null;
  if (!weekTasks) return null;
  const rows = goalProgress(
    weekReview(weekTasks, monday, categories.map((c) => c.id)),
    categories,
  );
  return (
    <section className="weekgoals" aria-label={t('goal.title')}>
      <h2>{t('goal.title')}</h2>
      <GoalList rows={rows} />
    </section>
  );
}
