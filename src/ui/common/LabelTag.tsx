import type { CSSProperties } from 'react';
import type { Label } from '../../domain/labels';
import { usePlanner } from '../../state/planner';
import { categoryColor, categoryName } from './category';

/**
 * A small category tag: a dot in the category's color and its name. `iconOnly` keeps just
 * the dot, to fit tight spots like calendar cards. Nothing shows for a deleted category.
 */
export function LabelTag({ label, iconOnly }: { label: Label; iconOnly?: boolean }) {
  const { categories } = usePlanner();
  const c = categories.find((x) => x.id === label);
  if (!c) return null;
  const name = categoryName(c);
  return (
    <span
      className={'lbl' + (iconOnly ? ' icon-only' : '')}
      style={{ '--lc': categoryColor(c) } as CSSProperties}
      title={name}
      aria-label={iconOnly ? name : undefined}
    >
      <i className="lbl-dot" aria-hidden="true" />
      {!iconOnly && name}
    </span>
  );
}
