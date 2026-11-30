import { t as tr } from '../../i18n';
import { planner, usePlanner, type Template } from '../../state/planner';
import { Icon } from '../common/Icon';
import { TemplateGrid } from './TemplateGrid';

/**
 * A new task's first step: what kind of thing it is. Picking a template fills in its title,
 * notes, length, color and category (so it counts towards that category); "Blank" starts empty.
 */
export function TemplateStep({ onPick, onBlank }: { onPick: (tpl: Template) => void; onBlank: () => void }) {
  usePlanner(); // the examples count below changes as they are added
  const missing = planner.missingExampleTemplates();
  return (
    <section className="tplstep" aria-label={tr('tpl.pickFirst')}>
      <p className="tplstep-lead">{tr('tpl.pickFirst')}</p>
      <TemplateGrid
        onPick={onPick}
        before={
          <div className="tplstep-actions">
            <button type="button" className="btn" onClick={onBlank}>
              <Icon name="plus" size={15} />
              {tr('tpl.blank')}
            </button>
            {missing > 0 && (
              <button type="button" className="btn ghost" onClick={() => planner.addExampleTemplates()}>
                <Icon name="template" size={15} />
                {tr('tpl.addMore', { n: missing })}
              </button>
            )}
          </div>
        }
      />
    </section>
  );
}

/** Under a new task's title: the template it was started from, with a way back to pick another. */
export function TemplateChip({ template, onChange }: { template: Template | null; onChange: () => void }) {
  return (
    <div className="tplchip">
      <Icon name="template" size={14} />
      <span className="tplchip-name">{template ? template.name : tr('tpl.none')}</span>
      <button type="button" className="linkbtn" onClick={onChange}>
        {tr(template ? 'tpl.change' : 'tpl.choose')}
      </button>
    </div>
  );
}
