import type { Label } from '../domain/labels';
import type { KV } from './demo/demoStore';
import { exampleTemplates } from './templateExamples';

/** A reusable starting point for a task: its notes (a checklist or a table, usually), how it looks and how long it takes. */
export interface Template {
  id: string;
  name: string;
  title: string;
  description: string;
  colorId: string;
  label?: Label;
  tags?: string[];
  /** How long a task made from it lasts. Unset keeps the task's own length. */
  minutes?: number;
}

const KEY = 'planner_templates';

const byName = (a: Template, b: Template) => a.name.localeCompare(b.name);
/** An id no template in `list` has (two saved in the same millisecond still differ). */
const newId = (list: Template[]) => {
  let n = Date.now();
  while (list.some((x) => x.id === `tpl-${n.toString(36)}`)) n++;
  return `tpl-${n.toString(36)}`;
};

const isTemplate = (x: unknown): x is Template =>
  !!x && typeof x === 'object' && typeof (x as Template).id === 'string' && typeof (x as Template).name === 'string' && typeof (x as Template).description === 'string';

/**
 * Templates saved in this browser, shared by the demo and Google Calendar. Until the first
 * one is saved or deleted, the list is `examples()`.
 */
export function createTemplateStore(kv: KV = localStorage, examples: () => Template[] = () => []) {
  const load = (): Template[] => {
    try {
      const raw = kv.getItem(KEY);
      if (raw == null) return examples();
      const items: unknown = JSON.parse(raw);
      return Array.isArray(items) ? items.filter(isTemplate) : [];
    } catch {
      return [];
    }
  };
  const save = (items: Template[]) => {
    try {
      kv.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  };
  /** The examples not in the list (by id or by name). */
  const missingExamples = (): Template[] => {
    const list = load();
    const names = new Set(list.map((x) => x.name.trim().toLocaleLowerCase()));
    return examples().filter((ex) => !list.some((x) => x.id === ex.id) && !names.has(ex.name.trim().toLocaleLowerCase()));
  };
  return {
    load,
    /** Saves `t` as a new template, replacing one with the same name. Returns the list. */
    add(t: Omit<Template, 'id'>): Template[] {
      const same = (x: Template) => x.name.trim().toLocaleLowerCase() === t.name.trim().toLocaleLowerCase();
      const list = load();
      const old = list.find(same);
      const next = [...list.filter((x) => !same(x)), { ...t, id: old?.id ?? newId(list) }].sort(byName);
      save(next);
      return next;
    },
    /** Saves changes to the template with `t.id` (adds it if it's gone). Another one with its new name is replaced. */
    update(t: Template): Template[] {
      const name = t.name.trim().toLocaleLowerCase();
      const others = load().filter((x) => x.id !== t.id && x.name.trim().toLocaleLowerCase() !== name);
      const next = [...others, t].sort(byName);
      save(next);
      return next;
    },
    remove(id: string): Template[] {
      const next = load().filter((x) => x.id !== id);
      save(next);
      return next;
    },
    missingExamples,
    /** Adds the missing examples back. Returns how many were added. */
    addExamples(): number {
      const missing = missingExamples();
      if (missing.length) save([...load(), ...missing].sort((a, b) => a.name.localeCompare(b.name)));
      return missing.length;
    },
  };
}

export const templates = createTemplateStore(localStorage, exampleTemplates);
