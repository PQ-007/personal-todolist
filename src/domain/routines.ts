import { DEFAULT_COLOR } from './colors';
import { addMin, hm, sameDay, startOfDay, withTime } from './dates';
import type { Label } from './labels';
import { uncheckAll } from './markdown/tasks';
import type { NewTask, Task } from './types';

/** One event of a routine: when it starts, how long it lasts and what it is. */
export interface RoutineItem {
  /** Start time, "HH:MM". */
  time: string;
  minutes: number;
  title: string;
  description: string;
  colorId: string;
  label?: Label;
  tags?: string[];
}

/** A day template: several events put on a day at once ("Workday", "Weekend"). */
export interface Routine {
  id: string;
  name: string;
  items: RoutineItem[];
}

const startOn = (day: Date, time: string) => {
  const [h, m] = time.split(':').map(Number);
  return withTime(startOfDay(day), h!, m!);
};

/**
 * The tasks a routine puts on `day`, leaving out any already there (same title and start),
 * so applying a routine twice doesn't double the day.
 */
export function routineTasks(items: readonly RoutineItem[], day: Date, existing: readonly Task[]): NewTask[] {
  return items
    .map((i): NewTask => {
      const start = startOn(day, i.time);
      return {
        title: i.title,
        description: i.description,
        colorId: i.colorId || DEFAULT_COLOR,
        label: i.label,
        tags: i.tags,
        done: false,
        allDay: false,
        start,
        end: addMin(start, i.minutes),
      };
    })
    .filter((n) => !existing.some((t) => !t.allDay && t.title === n.title && t.start.getTime() === n.start.getTime()));
}

/** A routine's events from the timed tasks starting on `day`, with their checklists unticked. */
export function routineFromDay(tasks: readonly Task[], day: Date): RoutineItem[] {
  return tasks
    .filter((t) => !t.allDay && sameDay(t.start, day))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .map((t) => ({
      time: hm(t.start),
      minutes: Math.max(5, Math.round((t.end.getTime() - t.start.getTime()) / 60000)),
      title: t.title,
      description: uncheckAll(t.description),
      colorId: t.colorId,
      ...(t.label ? { label: t.label } : {}),
      ...(t.tags?.length ? { tags: t.tags } : {}),
    }));
}
