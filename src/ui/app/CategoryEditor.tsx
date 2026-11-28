import { useState, type CSSProperties } from 'react';
import { COLOR_IDS, colorOptions } from '../../domain/colors';
import { missingBuiltins, type Category } from '../../domain/labels';
import { fmtDuration, t } from '../../i18n';
import { planner, usePlanner } from '../../state/planner';
import { builtinName, categoryColor, categoryName } from '../common/category';
import { confirmDialog } from '../common/confirm';
import { ContextMenu, type MenuState } from '../common/ContextMenu';
import { Icon } from '../common/Icon';

/** Weekly goals offered, in hours. */
const GOAL_HOURS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40];

/**
 * The categories, edited in place: drag to reorder, click the swatch for a color, type a
 * name. Changes apply at once. A new category gets the first color no other one uses.
 */
export function CategoryEditor() {
  const { categories } = usePlanner();
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);

  const pickColor = (c: Category, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setMenu({
      x: r.left,
      y: r.bottom + 4,
      label: t('cat.color'),
      items: [{ kind: 'swatches', label: t('cat.color'), value: c.colorId, options: colorOptions(t), onSelect: (colorId) => planner.updateCategory(c.id, { colorId }) }],
    });
  };

  const remove = (c: Category) =>
    void confirmDialog({
      title: t('cat.deleteTitle', { name: categoryName(c) }),
      message: t('cat.deleteBody'),
      confirmLabel: t('cat.delete'),
      danger: true,
    }).then((ok) => ok && planner.removeCategory(c.id));

  const add = () => {
    const used = new Set(categories.map((c) => c.colorId));
    const colorId = COLOR_IDS.find((id) => !used.has(id)) ?? COLOR_IDS[categories.length % COLOR_IDS.length]!;
    setFresh(planner.addCategory('', colorId).id);
  };

  const endDrag = () => {
    setDrag(null);
    setOver(null);
  };

  return (
    <>
      <ul className="cats" onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}>
        {categories.map((c, i) => (
          <li
            key={c.id}
            className={'cat-row' + (drag === c.id ? ' dragging' : '') + (over === i && drag !== c.id ? ' drop-before' : '')}
            style={{ '--lc': categoryColor(c) } as CSSProperties}
            draggable
            onDragStart={(e) => {
              // Typing in the name field selects text instead of dragging the row.
              if ((e.target as Element).closest('input')) return e.preventDefault();
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', c.id);
              setDrag(c.id);
            }}
            onDragOver={(e) => {
              if (!drag) return;
              e.preventDefault();
              const r = e.currentTarget.getBoundingClientRect();
              setOver(e.clientY < r.top + r.height / 2 ? i : i + 1);
            }}
            onDrop={(e) => {
              if (!drag || over == null) return;
              e.preventDefault();
              const from = categories.findIndex((x) => x.id === drag);
              planner.moveCategory(drag, over > from ? over - 1 : over);
              endDrag();
            }}
            onDragEnd={endDrag}
          >
            <span className="cat-grip" title={t('cat.move')} aria-hidden="true">
              <Icon name="grip" size={14} />
            </span>
            <button type="button" className="cat-sw" aria-label={t('cat.color')} title={t('cat.color')} onClick={(e) => pickColor(c, e.currentTarget)} />
            <input
              type="text"
              value={c.name}
              placeholder={builtinName(c.id) ?? t('cat.newName')}
              aria-label={t('cat.name')}
              maxLength={40}
              autoComplete="off"
              autoFocus={fresh === c.id}
              onChange={(e) => planner.updateCategory(c.id, { name: e.target.value })}
            />
            <select
              className={'cat-goal' + (c.goalMinutes ? ' set' : '')}
              value={c.goalMinutes ?? 0}
              aria-label={t('goal.label')}
              title={t('goal.label')}
              onChange={(e) => planner.updateCategory(c.id, { goalMinutes: Number(e.target.value) || undefined })}
            >
              <option value={0}>{t('goal.none')}</option>
              {GOAL_HOURS.map((h) => (
                <option key={h} value={h * 60}>
                  {t('goal.short', { time: fmtDuration(h * 60) })}
                </option>
              ))}
            </select>
            <button type="button" className="iconbtn danger" aria-label={t('cat.delete')} title={t('cat.delete')} onClick={() => remove(c)}>
              <Icon name="trash" size={16} />
            </button>
          </li>
        ))}
        {over === categories.length && <li className="cat-end drop-before" aria-hidden="true" />}
      </ul>
      <div className="cat-actions">
        <button type="button" className="btn ghost cat-add" onClick={add}>
          <Icon name="plus" size={16} />
          {t('cat.add')}
        </button>
        {missingBuiltins(categories).length > 0 && (
          <button type="button" className="btn ghost cat-add" onClick={() => planner.addBuiltinCategories()}>
            <Icon name="magic" size={16} />
            {t('cat.suggested')}
          </button>
        )}
      </div>
      <small className="cat-hint">{t('cat.hint')}</small>
      {menu && <ContextMenu menu={menu} onClose={() => setMenu(null)} />}
    </>
  );
}
