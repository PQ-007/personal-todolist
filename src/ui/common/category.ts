import { colorOf } from '../../domain/colors';
import { findCategory, isBuiltin, type BuiltinId, type Category, type Label } from '../../domain/labels';
import { t, type MsgKey } from '../../i18n';
import { planner } from '../../state/planner';
import type { MenuEntry } from './ContextMenu';

const BUILTIN_NAMES: Record<BuiltinId, MsgKey> = {
  work: 'label.work',
  personal: 'label.personal',
  health: 'label.health',
  study: 'label.study',
  family: 'label.family',
  social: 'label.social',
  home: 'label.home',
  finance: 'label.finance',
  hobby: 'label.hobby',
  travel: 'label.travel',
};

/** A built-in category's translated name (what it shows until renamed). */
export const builtinName = (id: Label) => (isBuiltin(id) ? t(BUILTIN_NAMES[id]) : undefined);

/** A category's name: as the user wrote it, else the built-in categories' translated names. */
export function categoryName(c: Category): string {
  return c.name.trim() || builtinName(c.id) || t('cat.untitled');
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
