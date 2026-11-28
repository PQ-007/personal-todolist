import { isLabel } from '../domain/labels';
import type { Routine, RoutineItem } from '../domain/routines';
import { getLang, type Lang } from '../i18n';
import type { KV } from './demo/demoStore';
import { exampleTemplates } from './templateExamples';

export type { Routine, RoutineItem };

const KEY = 'planner_routines';

/** An id no routine in `list` has (two saved in the same millisecond still differ). */
const newId = (list: Routine[]) => {
  let n = Date.now();
  while (list.some((r) => r.id === `rt-${n.toString(36)}`)) n++;
  return `rt-${n.toString(36)}`;
};
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const isItem = (x: unknown): x is RoutineItem => {
  const i = x as RoutineItem;
  return !!i && typeof i === 'object' && TIME.test(i.time) && Number.isFinite(i.minutes) && i.minutes > 0 && typeof i.title === 'string' && typeof i.description === 'string' && typeof i.colorId === 'string';
};
const clean = (x: unknown): Routine | null => {
  const r = x as Routine;
  if (!r || typeof r !== 'object' || typeof r.id !== 'string' || typeof r.name !== 'string' || !Array.isArray(r.items)) return null;
  const items = r.items.filter(isItem).map((i) => ({ ...i, label: isLabel(i.label) ? i.label : undefined }));
  return { id: r.id, name: r.name, items: items.sort((a, b) => a.time.localeCompare(b.time)) };
};

/** Example routines, made of the example templates, in `lang`. */
export function exampleRoutines(lang: Lang = getLang()): Routine[] {
  const tpl = new Map(exampleTemplates(lang).map((t) => [t.id, t]));
  const item = (id: string, time: string): RoutineItem => {
    const t = tpl.get(id)!;
    return { time, minutes: t.minutes ?? 60, title: t.title, description: t.description, colorId: t.colorId, label: t.label };
  };
  const names: Record<Lang, [string, string]> = { en: ['Workday', 'Weekend'], mn: ['Ажлын өдөр', 'Амралтын өдөр'], ja: ['平日', '週末'] };
  return [
    { id: 'rx-workday', name: names[lang][0], items: [item('ex-morning', '07:00'), item('ex-deepwork', '09:00'), item('ex-meeting', '11:00'), item('ex-workout', '18:30')] },
    { id: 'rx-weekend', name: names[lang][1], items: [item('ex-morning', '08:00'), item('ex-groceries', '10:00'), item('ex-study', '14:00'), item('ex-weekly', '19:00')] },
  ];
}

/**
 * Routines saved in this browser, shared by the demo and Google Calendar. Until the first one
 * is saved or deleted, the list is `examples()`.
 */
export function createRoutineStore(kv: KV = localStorage, examples: () => Routine[] = () => []) {
  const load = (): Routine[] => {
    try {
      const raw = kv.getItem(KEY);
      if (raw == null) return examples();
      const items: unknown = JSON.parse(raw);
      return Array.isArray(items) ? items.map(clean).filter((r): r is Routine => !!r) : [];
    } catch {
      return [];
    }
  };
  const save = (items: Routine[]) => {
    try {
      kv.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  };
  return {
    load,
    /** Saves a routine, replacing one with the same name. Returns the list. */
    add(r: Omit<Routine, 'id'>): Routine[] {
      const same = (x: Routine) => x.name.trim().toLocaleLowerCase() === r.name.trim().toLocaleLowerCase();
      const list = load();
      const old = list.find(same);
      const next = [...list.filter((x) => !same(x)), clean({ ...r, id: old?.id ?? newId(list) })!];
      save(next);
      return next;
    },
    /** Saves changes to the routine with `r.id`, keeping its place in the list (adds it if it's gone). */
    update(r: Routine): Routine[] {
      const list = load();
      const fixed = clean(r)!;
      const next = list.some((x) => x.id === r.id) ? list.map((x) => (x.id === r.id ? fixed : x)) : [...list, fixed];
      save(next);
      return next;
    },
    remove(id: string): Routine[] {
      const next = load().filter((x) => x.id !== id);
      save(next);
      return next;
    },
  };
}

export const routines = createRoutineStore(localStorage, exampleRoutines);
