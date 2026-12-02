import type { CSSProperties } from 'react';
import { colorOf } from '../../domain/colors';
import { addDays, startOfDay, ymd } from '../../domain/dates';
import type { Task } from '../../domain/types';

/** Tasks per day (yyyy-mm-dd) between `from` and `to`, each day's in start order. */
export function tasksByDay(tasks: Task[], from: Date, to: Date): Map<string, Task[]> {
  const out = new Map<string, Task[]>();
  const sorted = [...tasks].sort((a, b) => a.start.getTime() - b.start.getTime());
  for (const task of sorted) {
    for (let d = startOfDay(task.start < from ? from : task.start); d < task.end && d < to; d = addDays(d, 1)) {
      const key = ymd(d);
      const list = out.get(key);
      if (list) list.push(task);
      else out.set(key, [task]);
    }
  }
  return out;
}

/** The gap between arcs sharing a ring, in degrees. */
const GAP = 14;

/**
 * The conic gradient of one ring: one arc per task in its color, from the top, clockwise
 * (a single task fills the ring). Finished tasks are drawn faint.
 */
export function ringGradient(tasks: Task[]): string {
  if (tasks.length === 1) return `conic-gradient(${arcColor(tasks[0]!)} 0 360deg)`;
  const step = 360 / tasks.length;
  const stops = tasks.flatMap((t, i) => {
    const a = i * step + GAP / 2;
    const b = (i + 1) * step - GAP / 2;
    return [`transparent ${i * step}deg ${a}deg`, `${arcColor(t)} ${a}deg ${b}deg`, `transparent ${b}deg ${(i + 1) * step}deg`];
  });
  return `conic-gradient(${stops.join(',')})`;
}

// Rings take a soft tone of the task's color (mixed into the background by --ring-mix, set per
// theme in app.css); finished tasks fade further.
const arcColor = (t: Task) => `color-mix(in srgb,${colorOf(t.colorId)} var(${t.done ? '--ring-mix-done' : '--ring-mix'}),var(--bg))`;

/**
 * The rings of a day: one full ring per task in its color, stacked outward from the date in
 * start order. With more tasks than `max` rings, the outermost ring is shared by the rest,
 * one arc each. Nothing for a free day.
 */
export function DayRing({ tasks, max = 2 }: { tasks: Task[] | undefined; max?: number }) {
  if (!tasks?.length) return null;
  const rings = tasks.length <= max ? tasks.map((t) => [t]) : [...tasks.slice(0, max - 1).map((t) => [t]), tasks.slice(max - 1)];
  return (
    <>
      {rings.map((ring, k) => (
        <i key={k} className="ring" aria-hidden="true" style={{ '--ring': ringGradient(ring), '--k': k } as CSSProperties} />
      ))}
    </>
  );
}
