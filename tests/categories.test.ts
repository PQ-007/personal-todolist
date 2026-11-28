import { describe, expect, it } from 'vitest';
import { BUILTIN_CATEGORIES, cleanCategories, DEFAULT_CATEGORIES, missingBuiltins, newCategoryId } from '../src/domain/labels';
import { stepDay, visibleRange } from '../src/domain/views';
import { weekReview } from '../src/domain/review';
import type { Task } from '../src/domain/types';

describe('categories', () => {
  it('starts with Work and Personal', () => {
    expect(cleanCategories(undefined)).toEqual(DEFAULT_CATEGORIES);
  });

  it('keeps valid categories once each, in order', () => {
    const raw = [
      { id: 'c1', name: 'Hobby', colorId: '5' },
      { id: 'c1', name: 'Again', colorId: '6' },
      { id: 'all', name: 'Reserved', colorId: '6' },
      { id: 'work', name: '', colorId: '9' },
      'junk',
    ];
    expect(cleanCategories(raw).map((c) => c.id)).toEqual(['c1', 'work']);
  });

  it('offers the built-in categories a saved list is missing', () => {
    const saved = [{ id: 'work', name: 'Job', colorId: '9' }, { id: 'c1', name: 'Mine', colorId: '5' }];
    const missing = missingBuiltins(saved).map((c) => c.id);
    expect(missing).not.toContain('work');
    expect(missing).toHaveLength(BUILTIN_CATEGORIES.length - 1);
    expect(new Set(BUILTIN_CATEGORIES.map((c) => c.colorId)).size).toBe(BUILTIN_CATEGORIES.length);
  });

  it('makes ids that are not taken', () => {
    const id = newCategoryId([{ id: 'c' + (1000).toString(36), name: '', colorId: '9' }], 1000);
    expect(id).toBe('c' + (1001).toString(36));
  });

  it('reviews a week by every category, in the given order', () => {
    const task = (label?: string, done = false): Task => ({
      id: Math.random().toString(36),
      title: 't',
      description: '',
      start: new Date(2026, 10, 24, 9),
      end: new Date(2026, 10, 24, 10),
      allDay: false,
      colorId: '9',
      done,
      label,
    });
    const r = weekReview([task('c1', true), task('work'), task()], new Date(2026, 10, 23), ['work', 'c1']);
    expect(r.byLabel.map((l) => [l.label, l.done, l.total])).toEqual([
      ['work', 0, 1],
      ['c1', 1, 1],
      [null, 0, 1],
    ]);
  });
});

describe('year view', () => {
  it('shows January 1 to December 31', () => {
    const r = visibleRange({ view: 'year', day: new Date(2028, 5, 15), span: 1 });
    expect(r.from).toEqual(new Date(2028, 0, 1));
    expect(r.days).toBe(366);
  });

  it('steps a year at a time', () => {
    expect(stepDay({ view: 'year', day: new Date(2026, 10, 28), span: 1 }, 1)).toEqual(new Date(2027, 10, 28));
  });
});

describe('saved categories', () => {
  it('get the newer built-in categories once, and deleting them afterwards sticks', async () => {
    const { loadCategories, saveCategories } = await import('../src/state/settings');
    localStorage.clear();
    localStorage.setItem('planner_categories', JSON.stringify([{ id: 'work', name: 'Job', colorId: '9' }, { id: 'personal', name: '', colorId: '4' }]));
    const first = loadCategories();
    expect(first[0]).toEqual({ id: 'work', name: 'Job', colorId: '9' });
    expect(first.map((c) => c.id)).toContain('health');
    saveCategories(first.filter((c) => c.id !== 'health'));
    expect(loadCategories().map((c) => c.id)).not.toContain('health');
  });
});
