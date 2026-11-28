/**
 * Every task can belong to one category (or none). A category has a name and a color; a task
 * put in a category takes its color, and can still be given another one.
 *
 * A task stores only the category's id, so renaming a category or changing its color never
 * touches the tasks. "work" and "personal" are the categories everyone starts with.
 */
export type Label = string;
/** Which tasks to show: everything, or one category. Tasks without one only show under "all". */
export type LabelFilter = 'all' | Label;

export interface Category {
  id: Label;
  /** As the user named it; empty for a starting category that was never renamed (shown translated). */
  name: string;
  /** Google Calendar colorId (see colors.ts). */
  colorId: string;
}

export const DEFAULT_CATEGORIES: readonly Category[] = [
  { id: 'work', name: '', colorId: '9' },
  { id: 'personal', name: '', colorId: '4' },
];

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
    out.push({ id: c.id, name: c.name.slice(0, 40), colorId: c.colorId });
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

export const matchesFilter = (t: { label?: Label }, f: LabelFilter) => f === 'all' || t.label === f;
/** The category new tasks get under a filter. */
export const labelFor = (f: LabelFilter): Label | undefined => (f === 'all' ? undefined : f);
