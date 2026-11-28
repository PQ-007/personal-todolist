import { useCallback, useState } from 'react';
import { t as tr } from '../../i18n';
import { planner, type Template } from '../../state/planner';
import { Icon } from '../common/Icon';
import { canBeTemplate, templateFrom, type Draft } from './draft';
import { TemplatePicker } from './TemplatePicker';

/** The templates button: opens the picker to apply one to the draft, or save the draft as one. */
export function TemplateButton({ draft, onApply }: { draft: Draft; onApply: (tpl: Template) => void }) {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const close = useCallback(() => setAnchor(null), []);

  const save = () => {
    const tpl = templateFrom(draft);
    planner.addTemplate(tpl);
    planner.toast(tr('tpl.saved', { name: tpl.name }));
  };

  return (
    <>
      <button
        type="button"
        className="btn ghost"
        aria-haspopup="dialog"
        aria-expanded={!!anchor}
        title={tr('tpl.title')}
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget.getBoundingClientRect())}
      >
        <Icon name="template" size={16} />
        <span className="btn-label">{tr('tpl.title')}</span>
      </button>
      {anchor && <TemplatePicker anchor={anchor} canSave={canBeTemplate(draft)} onApply={onApply} onSave={save} onClose={close} />}
    </>
  );
}
