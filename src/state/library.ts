import { routines as routineStore, type Routine } from '../data/routineStore';
import { templates as templateStore, type Template } from '../data/templateStore';
import { addDays, hm, startOfDay } from '../domain/dates';
import { routineFromDay, routineTasks, type RoutineItem } from '../domain/routines';
import { itemFromTemplate, nextFreeSlot, taskFromItem } from '../domain/stack';
import type { Task } from '../domain/types';
import { fmtDate, t as tr } from '../i18n';
import type { StateAccess } from './plannerState';
import type { Calendar } from './todoStack';

const dayName = (d: Date) => fmtDate(d, { month: 'short', day: 'numeric', weekday: 'short' });

/**
 * Templates (one event) and routines (a day of events): saved in this browser and put on the
 * calendar from here. Everything put on the calendar can be undone from its toast.
 */
export class Library {
  constructor(
    private state: StateAccess,
    private calendar: Calendar,
  ) {}

  /** Reads both lists into the state. */
  load() {
    this.state.set({ templates: templateStore.load(), routines: routineStore.load() });
  }

  /* ---------- templates ---------- */

  addTemplate(template: Omit<Template, 'id'>) {
    this.state.set({ templates: templateStore.add(template) });
  }
  /** Saves changes to template `id`, or a new template when there is none. */
  saveTemplate(template: Omit<Template, 'id'>, id?: string) {
    this.state.set({ templates: id ? templateStore.update({ ...template, id }) : templateStore.add(template) });
    this.state.toast(tr('tpl.saved', { name: template.name }));
  }
  /** Deletes a template; undo puts it back. */
  removeTemplate(id: string) {
    const gone = this.state.get().templates.find((x) => x.id === id);
    if (!gone) return;
    this.state.set({ templates: templateStore.remove(id) });
    this.state.toast(tr('toast.deleted', { title: gone.name }), {
      label: tr('toast.undo'),
      run: () => this.state.set({ templates: templateStore.update(gone) }),
    });
  }
  missingExamples = () => templateStore.missingExamples().length;
  addExamples() {
    const n = templateStore.addExamples();
    this.state.set({ templates: templateStore.load() });
    if (n) this.state.toast(tr('tpl.added', { n }));
  }

  /** A new task from `tpl` at `start` (or on that day when `allDay`). */
  placeTemplate(tpl: Template, start: Date, allDay = false) {
    const item = itemFromTemplate(tpl, '');
    const id = this.calendar.add(taskFromItem(item, start, allDay));
    this.state.toast(tr('stack.scheduled', { title: item.title, when: dayName(start) + (allDay ? '' : ' ' + hm(start)) }), {
      label: tr('toast.undo'),
      run: () => this.calendar.remove(id),
    });
  }

  /** A new task from `tpl` at the first free time on `day`. */
  async placeTemplateOn(tpl: Template, day: Date) {
    const tasks = await this.tasksOn(day);
    if (!tasks) return;
    const item = itemFromTemplate(tpl, '');
    this.placeTemplate(tpl, nextFreeSlot(tasks, startOfDay(day), item.minutes, new Date()));
  }

  /* ---------- routines ---------- */

  /** Saves a routine: changes to routine `id`, or a new one (replacing one with the same name). */
  saveRoutine(name: string, items: RoutineItem[], id?: string) {
    this.state.set({ routines: id ? routineStore.update({ id, name, items }) : routineStore.add({ name, items }) });
    this.state.toast(tr('routine.saved', { name }));
  }
  /** Deletes a routine; undo puts it back where it was. */
  removeRoutine(id: string) {
    const list = this.state.get().routines;
    const gone = list.find((r) => r.id === id);
    if (!gone) return;
    this.state.set({ routines: routineStore.remove(id) });
    this.state.toast(tr('toast.deleted', { title: gone.name }), {
      label: tr('toast.undo'),
      run: () => {
        routineStore.update(gone);
        // Back in its old place.
        const order = list.map((r) => r.id);
        this.state.set({ routines: routineStore.load().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)) });
      },
    });
  }

  /** The events a routine made from `day` would have (its timed tasks). */
  async itemsFromDay(day: Date): Promise<RoutineItem[] | null> {
    const tasks = await this.tasksOn(day);
    return tasks && routineFromDay(tasks, day);
  }

  /** Puts a routine's events on `day`, skipping those already there. Undo removes them. */
  async applyRoutine(routine: Routine, day: Date) {
    const tasks = await this.tasksOn(day);
    if (!tasks) return;
    const added = routineTasks(routine.items, day, tasks);
    if (!added.length) {
      this.state.toast(tr('routine.allThere', { day: dayName(day) }));
      return;
    }
    const ids = added.map((task) => this.calendar.add(task));
    this.state.toast(tr('routine.applied', { n: added.length, name: routine.name }), {
      label: tr('toast.undo'),
      run: () => ids.forEach((id) => this.calendar.remove(id)),
    });
  }

  /** The tasks on `day`: those on screen, else looked up. Null (after a toast) when that fails. */
  private async tasksOn(day: Date): Promise<Task[] | null> {
    const d = startOfDay(day);
    const { range, tasks } = this.state.get();
    if (d >= range.from && d < addDays(range.from, range.days)) return tasks;
    try {
      return await this.calendar.tasksIn(d, 1);
    } catch (e) {
      this.state.fail(e);
      return null;
    }
  }
}
