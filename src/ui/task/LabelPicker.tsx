import type { CSSProperties } from 'react';
import type { Label } from '../../domain/labels';
import { t as tr } from '../../i18n';
import { usePlanner } from '../../state/planner';
import { categoryColor, categoryName } from '../common/category';

/** One of the categories, or none. */
export function LabelPicker({ value, onChange }: { value?: Label; onChange: (label: Label | undefined) => void }) {
  const { categories } = usePlanner();
  return (
    <div className="mlabel" role="radiogroup" aria-label={tr('label.field')}>
      <button type="button" role="radio" aria-checked={!value} className={'lblopt' + (!value ? ' on' : '')} onClick={() => onChange(undefined)}>
        {tr('label.none')}
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          role="radio"
          aria-checked={value === c.id}
          className={'lblopt cat' + (value === c.id ? ' on' : '')}
          style={{ '--lc': categoryColor(c) } as CSSProperties}
          onClick={() => onChange(c.id)}
        >
          <i className="lbl-dot" aria-hidden="true" />
          {categoryName(c)}
        </button>
      ))}
    </div>
  );
}
