import { describe, expect, it } from 'vitest';
import { createDemoStore } from '../src/data/demo/demoStore';
import type { TaskStore } from '../src/data/store';
import { addDays, startOfDay } from '../src/domain/dates';
import { Planner, type Auth } from '../src/state/planner';
import { loadSettings } from '../src/state/settings';

/** A Google Calendar stand-in that counts the reads sent to it. */
function counting() {
  const calendar = createDemoStore();
  const calls = { list: 0 };
  const store: TaskStore = {
    ...calendar,
    kind: 'google',
    list: (from, to) => {
      calls.list++;
      return calendar.list(from, to);
    },
  };
  return { store, calls };
}

const auth: Auth = {
  restoreToken: () => {},
  ensureToken: async () => true,
  authUnreachable: () => false,
  loadGis: async () => {},
  signIn: async () => {},
  signOut: async () => {},
};

async function setup() {
  localStorage.clear();
  const net = counting();
  const p = new Planner({ settings: { ...loadSettings(), mode: 'google' }, makeStore: () => net.store, auth });
  p.setView('week');
  await p.refresh();
  net.calls.list = 0;
  return { p, calls: net.calls };
}

describe('saving Google API calls', () => {
  it('shows a week seen a moment ago without asking Google again', async () => {
    const { p, calls } = await setup();
    p.step(1);
    await p.idle();
    expect(calls.list).toBe(1);
    p.step(-1);
    await p.idle();
    expect(calls.list).toBe(1);
    expect(p.get().tasks.length).toBeGreaterThan(0);
  });

  it('answers lookups inside the days on screen from what is loaded', async () => {
    const { p, calls } = await setup();
    const { from } = p.get().range;
    const found = await p.peek(from, addDays(from, 3));
    expect(calls.list).toBe(0);
    expect(found.every((t) => t.start < addDays(from, 3))).toBe(true);
  });

  it('reuses a lookup until a change is made here', async () => {
    const { p, calls } = await setup();
    const later = addDays(startOfDay(new Date()), 60);
    await p.peek(later, addDays(later, 30));
    await p.peek(later, addDays(later, 30));
    expect(calls.list).toBe(1);
    await p.create({ title: 'New', description: '', colorId: '9', done: false, allDay: false, start: new Date(), end: new Date(Date.now() + 36e5) });
    await p.peek(later, addDays(later, 30));
    expect(calls.list).toBe(2);
  });

  it('changes the category filter without asking Google, keeping every task loaded', async () => {
    const { p, calls } = await setup();
    const loaded = p.get().tasks.length;
    p.toggleFilter('work');
    p.toggleFilter('personal');
    p.toggleFilter('work');
    p.setFilter('all');
    await p.idle();
    expect(calls.list).toBe(0);
    expect(p.get().tasks.length).toBe(loaded);
  });
});
