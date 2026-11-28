import { useState, type CSSProperties, type MouseEvent } from 'react';
import { colorOf, colorOptions, DEFAULT_COLOR } from '../../domain/colors';
import type { Label } from '../../domain/labels';
import { toggleTaskLine } from '../../domain/markdown/tasks';
import { LENGTHS } from '../../domain/stack';
import { formatTags, parseTagField } from '../../domain/tags';
import { fmtDuration, t } from '../../i18n';
import { planner, type Template } from '../../state/planner';
import { categoryItems } from '../common/category';
import { ContextMenu, type MenuState } from '../common/ContextMenu';
import { Dialog } from '../common/Dialog';
import { Icon } from '../common/Icon';
import { isImeKey } from '../common/ime';
import { LabelTag } from '../common/LabelTag';
import { NotesTabs } from '../task/NotesTabs';

/** The lengths offered: the usual ones plus the template's own. */
const lengthsFor = (minutes: number) => [...new Set([...LENGTHS, minutes])].sort((a, b) => a - b);

/**
 * Creating or editing a template: its name, the title its events get (the name when empty),
 * length, color and category, tags, and notes (checklists and tables, as in a task).
 */
export function TemplateDialog({ template, onClose }: { template?: Template; onClose: () => void }) {
  const [name, setName] = useState(template?.name ?? '');
  const [title, setTitle] = useState(template && template.title !== template.name ? template.title : '');
  const [minutes, setMinutes] = useState(template?.minutes ?? 60);
  const [colorId, setColorId] = useState(template?.colorId ?? DEFAULT_COLOR);
  const [label, setLabel] = useState<Label | undefined>(template?.label);
  const [tagsText, setTagsText] = useState(formatTags(template?.tags));
  const [description, setDescription] = useState(template?.description ?? '');
  const [menu, setMenu] = useState<MenuState | null>(null);
  const ok = !!name.trim();

  const lookMenu = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({
      x: r.left,
      y: r.bottom + 4,
      label: t('tpl.look'),
      items: [
        { kind: 'swatches', label: t('modal.color'), value: colorId, options: colorOptions(t), onSelect: setColorId },
        { kind: 'separator' },
        ...categoryItems(label, (patch) => {
          setLabel(patch.label);
          if (patch.colorId) setColorId(patch.colorId);
        }),
      ],
    });
  };

  const save = () => {
    if (!ok) return;
    const tags = parseTagField(tagsText);
    planner.saveTemplate(
      { name: name.trim(), title: title.trim() || name.trim(), description, colorId, minutes, ...(label ? { label } : {}), ...(tags.length ? { tags } : {}) },
      template?.id,
    );
    onClose();
  };

  const heading = t(template ? 'tpl.edit' : 'tpl.new');
  return (
    <Dialog label={heading} onRequestClose={onClose} className="tpldialog">
      <form
        className="rt tpl"
        style={{ '--c': colorOf(colorId) } as CSSProperties}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        onKeyDown={(e) => {
          // Ctrl/⌘+Enter saves from anywhere, like the task dialog.
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isImeKey(e)) {
            e.preventDefault();
            save();
          }
        }}
      >
        <header className="st-head">
          <h2>{heading}</h2>
          <button type="button" className="x" aria-label={t('modal.close')} onClick={onClose}>
            <Icon name="x" />
          </button>
        </header>
        <div className="tpl-body">
          <div className="tpl-row">
            <button type="button" className="rt-look" aria-label={t('tpl.look')} title={t('tpl.look')} onClick={lookMenu} />
            <label className="st-field tpl-name">
              <span>{t('tpl.name')}</span>
              <input
                type="text"
                value={name}
                autoFocus={!template}
                autoComplete="off"
                maxLength={60}
                aria-invalid={!ok}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) e.preventDefault();
                }}
              />
            </label>
            {label && <LabelTag label={label} />}
          </div>
          <div className="tpl-row">
            <label className="st-field tpl-title">
              <span>{t('tpl.eventTitle')}</span>
              <input
                type="text"
                value={title}
                placeholder={name.trim() || t('tpl.eventTitleHint')}
                autoComplete="off"
                maxLength={120}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) e.preventDefault();
                }}
              />
            </label>
            <label className="st-field tpl-len">
              <span>{t('tpl.length')}</span>
              <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                {lengthsFor(minutes).map((m) => (
                  <option key={m} value={m}>
                    {fmtDuration(m)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="st-field">
            <span>{t('tags.label')}</span>
            <input type="text" value={tagsText} placeholder={t('tags.placeholder')} autoComplete="off" spellCheck={false} onChange={(e) => setTagsText(e.target.value)} />
          </label>
          <NotesTabs value={description} onChange={setDescription} onToggle={(line) => setDescription((d) => toggleTaskLine(d, line))} />
        </div>
        <footer className="st-foot">
          {template && (
            <button
              type="button"
              className="btn danger ghost rt-del"
              onClick={() => {
                planner.removeTemplate(template.id);
                onClose();
              }}
            >
              {t('menu.delete')}
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>
            {t('modal.cancel')}
          </button>
          <button type="submit" className="btn primary" disabled={!ok}>
            {t('modal.save')}
          </button>
        </footer>
      </form>
      {menu && <ContextMenu menu={menu} onClose={() => setMenu(null)} />}
    </Dialog>
  );
}
