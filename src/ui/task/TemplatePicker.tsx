import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { t } from '../../i18n';
import { planner, type Template } from '../../state/planner';
import { Icon } from '../common/Icon';
import { TemplateGrid } from './TemplateGrid';

const EDGE = 8;

/**
 * Picking a template for the task being written: the template grid in a popover (Escape closes
 * it). Below: save the task as a template, or bring back the examples.
 */
export function TemplatePicker({
  anchor,
  canSave,
  onApply,
  onSave,
  onClose,
}: {
  anchor: DOMRect;
  canSave: boolean;
  onApply: (tpl: Template) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: anchor.left, top: anchor.bottom + 6 });

  // Below the button when it fits, else above it; always inside the window.
  useLayoutEffect(() => {
    const r = ref.current!.getBoundingClientRect();
    const below = anchor.bottom + 6;
    const top = below + r.height <= innerHeight - EDGE ? below : Math.max(EDGE, anchor.top - 6 - r.height);
    setPos({ left: Math.max(EDGE, Math.min(anchor.left, innerWidth - r.width - EDGE)), top });
  }, [anchor]);

  useEffect(() => {
    // A click elsewhere closes it (the button that opened it toggles it instead).
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element;
      if (!ref.current?.contains(el) && !el.closest('[aria-haspopup=dialog][aria-expanded=true]')) onClose();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [onClose]);

  return (
    <div ref={ref} className="tplpick" role="dialog" aria-label={t('tpl.title')} style={pos}>
      <TemplateGrid
        onPick={(tpl) => {
          onApply(tpl);
          onClose();
        }}
        // Closes the picker only, not the dialog under it.
        onEscape={onClose}
      />
      <footer className="tplpick-foot">
        <button
          type="button"
          className="btn ghost"
          disabled={!canSave}
          onClick={() => {
            onSave();
            onClose();
          }}
        >
          <Icon name="plus" size={15} />
          {t('tpl.save')}
        </button>
        {planner.missingExampleTemplates() > 0 && (
          <button type="button" className="btn ghost" onClick={() => planner.addExampleTemplates()}>
            <Icon name="template" size={15} />
            {t('tpl.examples')}
          </button>
        )}
      </footer>
    </div>
  );
}
