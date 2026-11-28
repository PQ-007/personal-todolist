import { useState, type CSSProperties } from 'react';
import { colorOf } from '../../domain/colors';
import { fmtDuration, t } from '../../i18n';
import { planner, type RoutineItem } from '../../state/planner';
import { Dialog } from '../common/Dialog';
import { Icon } from '../common/Icon';
import { isImeKey } from '../common/ime';

/** Saving a day's events as a routine: name it, and drop any events it shouldn't have. */
export function RoutineDialog({ items: initial, onClose }: { items: RoutineItem[]; onClose: () => void }) {
  const [name, setName] = useState('');
  const [items, setItems] = useState(initial);
  const ok = !!name.trim() && items.length > 0;

  const save = () => {
    if (!ok) return;
    planner.saveRoutine(name.trim(), items);
    onClose();
  };

  return (
    <Dialog label={t('routine.new')} onRequestClose={onClose} className="rtdialog">
      <form
        className="rt"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <header className="st-head">
          <h2>{t('routine.new')}</h2>
          <button type="button" className="x" aria-label={t('modal.close')} onClick={onClose}>
            <Icon name="x" />
          </button>
        </header>
        <label className="st-field rt-name">
          <span>{t('routine.name')}</span>
          <input
            type="text"
            value={name}
            placeholder={t('routine.namePlaceholder')}
            autoFocus
            autoComplete="off"
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isImeKey(e)) e.preventDefault();
            }}
          />
        </label>
        <ol className="rt-items">
          {items.map((i, n) => (
            <li key={n} style={{ '--c': colorOf(i.colorId) } as CSSProperties}>
              <span className="lib-time">{i.time}</span>
              <span className="lib-name">{i.title}</span>
              <span className="lib-len">{fmtDuration(i.minutes)}</span>
              <button
                type="button"
                className="iconbtn"
                aria-label={t('routine.removeItem')}
                title={t('routine.removeItem')}
                onClick={() => setItems(items.filter((_, k) => k !== n))}
              >
                <Icon name="x" size={14} />
              </button>
            </li>
          ))}
        </ol>
        <footer className="st-foot">
          <button type="button" className="btn" onClick={onClose}>
            {t('modal.cancel')}
          </button>
          <button type="submit" className="btn primary" disabled={!ok}>
            {t('modal.save')}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
