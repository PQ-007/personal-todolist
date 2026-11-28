import { describe, expect, it } from 'vitest';
import { createRoutineStore, exampleRoutines } from '../src/data/routineStore';
import { hm } from '../src/domain/dates';
import { routineFromDay, routineTasks, type RoutineItem } from '../src/domain/routines';
import { itemFromTemplate } from '../src/domain/stack';
import type { Task } from '../src/domain/types';

const day = new Date(2026, 10, 30);
const item = (time: string, title: string, minutes = 30): RoutineItem => ({ time, minutes, title, description: '- [ ] x', colorId: '9', label: 'work' });
const task = (title: string, h: number, m: number, minutes: number, extra: Partial<Task> = {}): Task => ({
  id: title,
  title,
  description: '- [x] done',
  start: new Date(2026, 10, 30, h, m),
  end: new Date(2026, 10, 30, h, m + minutes),
  allDay: false,
  colorId: '3',
  done: true,
  ...extra,
});

describe('routines', () => {
  it('puts its events on a day at their times', () => {
    const tasks = routineTasks([item('07:00', 'Wake'), item('09:30', 'Focus', 90)], day, []);
    expect(tasks.map((t) => [t.title, hm(t.start), hm(t.end), t.label, t.done])).toEqual([
      ['Wake', '07:00', '07:30', 'work', false],
      ['Focus', '09:30', '11:00', 'work', false],
    ]);
  });

  it('skips events already on the day, so applying twice adds nothing', () => {
    const existing = [task('Wake', 7, 0, 30)];
    expect(routineTasks([item('07:00', 'Wake'), item('08:00', 'Read')], day, existing).map((t) => t.title)).toEqual(['Read']);
  });

  it('is made from a day’s timed tasks, in order, unticked', () => {
    const items = routineFromDay([task('Late', 18, 0, 60), task('Early', 8, 15, 45), task('Trip', 0, 0, 0, { allDay: true })], day);
    expect(items.map((i) => [i.time, i.title, i.minutes])).toEqual([
      ['08:15', 'Early', 45],
      ['18:00', 'Late', 60],
    ]);
    expect(items[0]!.description).toBe('- [ ] done');
  });

  it('ships example routines in every language', () => {
    for (const lang of ['en', 'mn', 'ja'] as const) {
      const list = exampleRoutines(lang);
      expect(list).toHaveLength(2);
      expect(list.every((r) => r.items.length === 4)).toBe(true);
    }
  });

  it('saves by name and removes', () => {
    localStorage.clear();
    const store = createRoutineStore(localStorage);
    store.add({ name: 'Day', items: [item('09:00', 'A')] });
    const list = store.add({ name: 'day', items: [item('10:00', 'B'), item('08:00', 'C')] });
    expect(list).toHaveLength(1);
    expect(list[0]!.items.map((i) => i.time)).toEqual(['08:00', '10:00']);
    expect(store.remove(list[0]!.id)).toEqual([]);
  });
});

describe('editing routines', () => {
  it('saves changes in place, renames, and re-sorts events by time', () => {
    localStorage.clear();
    const store = createRoutineStore(localStorage);
    store.add({ name: 'A', items: [item('09:00', 'x')] });
    const [b] = store.add({ name: 'B', items: [item('09:00', 'y')] }).slice(-1);
    const list = store.update({ ...b!, name: 'B2', items: [item('18:00', 'late'), item('07:00', 'early')] });
    expect(list.map((r) => r.name)).toEqual(['A', 'B2']);
    expect(list[1]!.items.map((i) => i.title)).toEqual(['early', 'late']);
  });
});

describe('templates on the calendar', () => {
  it('last an hour unless they say', () => {
    expect(itemFromTemplate({ name: 'N', title: '', description: '', colorId: '9' }, 'x')).toMatchObject({ title: 'N', minutes: 60 });
    expect(itemFromTemplate({ name: 'N', title: 'T', description: '', colorId: '9', minutes: 45 }, 'x')).toMatchObject({ title: 'T', minutes: 45 });
  });
});

describe('scheduled routines', () => {
  it('keep valid weekdays once each, Monday first', async () => {
    const { cleanDays } = await import('../src/domain/routines');
    expect(cleanDays([0, 1, 1, 7, -1, 5, 'x'])).toEqual([1, 5, 0]);
  });

  it('fill today once, and deleted events stay deleted', async () => {
    const { Planner } = await import('../src/state/planner');
    const { loadSettings } = await import('../src/state/settings');
    localStorage.clear();
    const p = new Planner({ settings: { ...loadSettings(), mode: 'demo' } });
    p.setView('week');
    await p.refresh();
    const all = [0, 1, 2, 3, 4, 5, 6];
    p.saveRoutine('Daily', [item('05:15', 'Stretch'), item('05:45', 'Journal')], all);
    const mine = () => p.get().tasks.filter((t) => t.title === 'Stretch' || t.title === 'Journal');
    // Today is on screen, so it was filled right away.
    expect(mine().filter((t) => t.start.toDateString() === new Date().toDateString())).toHaveLength(2);
    // Deleting them and reloading doesn't bring them back.
    for (const t of mine()) await p.remove(t.id);
    await p.refresh();
    expect(mine().filter((t) => t.start.toDateString() === new Date().toDateString())).toHaveLength(0);
  });
});

describe('weekly goals', () => {
  it('compare each goal category with its planned time', async () => {
    const { goalProgress, weekReview } = await import('../src/domain/review');
    const at = (h: number, minutes: number, label?: string): Task => ({
      id: Math.random().toString(36),
      title: 't',
      description: '',
      start: new Date(2026, 10, 24, h),
      end: new Date(2026, 10, 24, h, minutes),
      allDay: false,
      colorId: '9',
      done: false,
      label,
    });
    const week = weekReview([at(9, 90, 'health'), at(12, 30, 'health'), at(14, 60, 'work')], new Date(2026, 10, 23), ['work', 'health']);
    expect(goalProgress(week, [{ id: 'work' }, { id: 'health', goalMinutes: 300 }, { id: 'study', goalMinutes: 120 }])).toEqual([
      { label: 'health', goal: 300, minutes: 120 },
      { label: 'study', goal: 120, minutes: 0 },
    ]);
  });
});
