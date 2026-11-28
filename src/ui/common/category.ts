import { colorOf } from '../../domain/colors';
import { findCategory, type Category, type Label } from '../../domain/labels';
import { t } from '../../i18n';
import { planner } from '../../state/planner';
import type { MenuEntry } from './ContextMenu';

/** A category's name: as the user wrote it, else the starting categories' translated names. */
export function categoryName(c: Category): string {
  if (c.name.trim()) return c.name.trim();
  if (c.id === 'work') return t('label.work');
  if (c.id === 'personal') return t('label.personal');
  return t('cat.untitled');
}

/** The category with id `id`, as currently defined (undefined once deleted). */
export const categoryOf = (id: Label | undefined) => findCategory(planner.get().categories, id);

/** The CSS color of a category. */
export const categoryColor = (c: Category) => colorOf(c.colorId);

/**
 * One menu item per category, checked for `current`. Picking a category brings its color;
 * picking the checked one takes the task out of it (keeping its color).
 */
export function categoryItems(current: Label | undefined, apply: (patch: { label?: Label; colorId?: string }) => void): MenuEntry[] {
  return planner.get().categories.map((c) => ({
    label: categoryName(c),
    color: categoryColor(c),
    checked: current === c.id,
    onSelect: () => apply(current === c.id ? { label: undefined } : { label: c.id, colorId: c.colorId }),
  }));
}
