/**
 * Every task can belong to one category (or none). A category has a name and a color; a task
 * put in a category takes its color, and can still be given another one.
 *
 * A task stores only the category's id, so renaming a category or changing its color never
 * touches the tasks. The built-in categories (BUILTIN_CATEGORIES) are what everyone starts with.
 */
export type Label = string;
/**
 * Which tasks to show: everything, or the tasks in any of some categories (never an empty
 * list). Tasks without a category only show under "all". Filtering happens on the tasks
 * already loaded; it never loads anything.
 */
export type LabelFilter = 'all' | readonly Label[];

export interface Category {
  id: Label;
  /** As the user named it; empty for a starting category that was never renamed (shown translated). */
  name: string;
  /** Google Calendar colorId (see colors.ts). */
  colorId: string;
  /** Hours (in minutes) to spend on it each week; unset for no goal. */
  goalMinutes?: number;
}

/** Ready-made categories, each in its own color; shown with translated names until renamed. */
export const BUILTIN_CATEGORIES: readonly Category[] = [
  { id: 'work', name: '', colorId: '9' },
  { id: 'personal', name: '', colorId: '4' },
  { id: 'health', name: '', colorId: '10' },
  { id: 'study', name: '', colorId: '3' },
  { id: 'family', name: '', colorId: '6' },
  { id: 'social', name: '', colorId: '7' },
  { id: 'home', name: '', colorId: '5' },
  { id: 'finance', name: '', colorId: '2' },
  { id: 'hobby', name: '', colorId: '1' },
  { id: 'travel', name: '', colorId: '11' },
];
export type BuiltinId = 'work' | 'personal' | 'health' | 'study' | 'family' | 'social' | 'home' | 'finance' | 'hobby' | 'travel';
export const isBuiltin = (id: Label): id is BuiltinId => BUILTIN_CATEGORIES.some((c) => c.id === id);

export const DEFAULT_CATEGORIES = BUILTIN_CATEGORIES;

/** The built-in categories missing from `list` (by id). */
export const missingBuiltins = (list: readonly Category[]) => BUILTIN_CATEGORIES.filter((b) => !list.some((c) => c.id === b.id));

const MAX_ID = 40;
const MAX_CATEGORIES = 24;

/** A category id as stored on a task: any short text without commas. */
export const isLabel = (v: unknown): v is Label => typeof v === 'string' && v.length > 0 && v.length <= MAX_ID && v !== 'all' && !v.includes(',');

const isCategory = (x: unknown): x is Category =>
  !!x && typeof x === 'object' && isLabel((x as Category).id) && typeof (x as Category).name === 'string' && typeof (x as Category).colorId === 'string';

/** Categories as read from storage: valid ones only, without duplicate ids. Nothing valid gives the defaults. */
export function cleanCategories(raw: unknown): Category[] {
  if (!Array.isArray(raw)) return [...DEFAULT_CATEGORIES];
  const seen = new Set<string>();
  const out: Category[] = [];
  for (const c of raw) {
    if (!isCategory(c) || seen.has(c.id)) continue;
    seen.add(c.id);
    const goal = c.goalMinutes;
    out.push({ id: c.id, name: c.name.slice(0, 40), colorId: c.colorId, ...(typeof goal === 'number' && goal > 0 && goal <= 168 * 60 ? { goalMinutes: Math.round(goal) } : {}) });
    if (out.length === MAX_CATEGORIES) break;
  }
  return out;
}

/** A new id that none of `list` uses. */
export function newCategoryId(list: readonly Category[], now = Date.now()): Label {
  let n = now;
  let id = 'c' + n.toString(36);
  while (list.some((c) => c.id === id)) id = 'c' + (++n).toString(36);
  return id;
}

export const findCategory = (list: readonly Category[], id: Label | undefined) => (id ? list.find((c) => c.id === id) : undefined);

export const matchesFilter = (t: { label?: Label }, f: LabelFilter) => f === 'all' || (t.label != null && f.includes(t.label));
/** The category new tasks get under a filter: the one category shown, if just one is. */
export const labelFor = (f: LabelFilter): Label | undefined => (f !== 'all' && f.length === 1 ? f[0] : undefined);
/** Whether category `id` is ticked in the filter ("all" ticks none). */
export const filterHas = (f: LabelFilter, id: Label) => f !== 'all' && f.includes(id);
/** Ticks or unticks category `id`; with none left, everything shows again. */
export function toggleFilter(f: LabelFilter, id: Label): LabelFilter {
  const cur = f === 'all' ? [] : f;
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  return next.length ? next : 'all';
}
/** The filter without category `id` (deleted). */
export const filterWithout = (f: LabelFilter, id: Label): LabelFilter => (filterHas(f, id) ? toggleFilter(f, id) : f);
