import type { StackItem } from '../../domain/stack';
import { planner, type Template } from '../../state/planner';

/**
 * The to-do (or template) being dragged from the side panel. HTML drag data can't be read
 * during dragover, so the calendar reads this to draw a preview of the block (its length and
 * color) under the pointer. A template is dragged as a to-do-like `item` plus the `template`
 * itself: dropping it adds a new task and leaves the template where it is.
 */
export const stackDrag: { item: StackItem | null; template: Template | null } = { item: null, template: null };

/** Drag data type for stack items, so other drags (files, text) are ignored. */
export const STACK_MIME = 'application/x-planner-stack';

export const isStackDrag = (e: { dataTransfer: DataTransfer | null }) =>
  !!stackDrag.item && !!e.dataTransfer?.types.includes(STACK_MIME);

/** A to-do being dragged (not a template), e.g. to reorder the stack. */
export const isTodoDrag = (e: { dataTransfer: DataTransfer | null }) => isStackDrag(e) && !stackDrag.template;

/** Drops what is dragged at `start` (or on that day when `allDay`). */
export function placeDragged(start: Date, allDay = false) {
  if (stackDrag.template) planner.placeTemplate(stackDrag.template, start, allDay);
  else if (stackDrag.item) planner.scheduleItem(stackDrag.item.id, start, allDay);
}

/** Drops what is dragged at the first free time on `day`. */
export function placeDraggedOn(day: Date) {
  if (stackDrag.template) void planner.placeTemplateOn(stackDrag.template, day);
  else if (stackDrag.item) void planner.scheduleItemOn(stackDrag.item.id, day);
}

/** True when the point is over the stack panel (used while dragging a calendar card). */
export function overStack(x: number, y: number): boolean {
  const r = document.querySelector('.stack')?.getBoundingClientRect();
  return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}
