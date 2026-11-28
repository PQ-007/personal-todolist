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

/** At most this many arcs; more tasks share the last ones' space. */
const MAX_ARCS = 8;
/** The gap between arcs, in degrees. */
const GAP = 14;

/**
 * The conic gradient of a day's ring: one arc per task in its color, in start order from the
 * top, clockwise. Finished tasks are drawn faint, so a day's ring fills in as work gets done.
 */
export function ringGradient(tasks: Task[]): string {
  const arcs = tasks.slice(0, MAX_ARCS);
  if (arcs.length === 1) {
    const t = arcs[0]!;
    return `conic-gradient(${arcColor(t)} 0 360deg)`;
  }
  const step = 360 / arcs.length;
  const stops = arcs.flatMap((t, i) => {
    const a = i * step + GAP / 2;
    const b = (i + 1) * step - GAP / 2;
    return [`transparent ${i * step}deg ${a}deg`, `${arcColor(t)} ${a}deg ${b}deg`, `transparent ${b}deg ${(i + 1) * step}deg`];
  });
  return `conic-gradient(${stops.join(',')})`;
}

const arcColor = (t: Task) => (t.done ? `color-mix(in srgb,${colorOf(t.colorId)} 35%,transparent)` : colorOf(t.colorId));

/** A ring of colored arcs around a date, one per task (see `ringGradient`). Nothing for a free day. */
export function DayRing({ tasks }: { tasks: Task[] | undefined }) {
  if (!tasks?.length) return null;
  return <i className="ring" aria-hidden="true" style={{ '--ring': ringGradient(tasks) } as CSSProperties} />;
}
