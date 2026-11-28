import { useState } from 'react';
import { t } from '../../i18n';
import type { MenuState } from '../common/ContextMenu';
import { LibraryPanel } from '../stack/LibraryPanel';
import { StackPanel } from '../stack/StackPanel';

const TAB_KEY = 'planner_panel_tab';
type Tab = 'todo' | 'library';
const loadTab = (): Tab => {
  try {
    return localStorage.getItem(TAB_KEY) === 'library' ? 'library' : 'todo';
  } catch {
    return 'todo';
  }
};

/**
 * Plan mode's right panel, in two tabs: the to-dos waiting to be dragged onto the calendar,
 * and the templates and routines that put new events on it.
 */
export function PlanPanel({ onMenu, onAdd }: { onMenu: (menu: MenuState) => void; onAdd: () => void }) {
  const [tab, setTab] = useState<Tab>(loadTab);
  const pick = (next: Tab) => {
    setTab(next);
    try {
      localStorage.setItem(TAB_KEY, next);
    } catch {
      /* storage unavailable: the tab is remembered for this session only */
    }
  };
  return (
    <aside className="planpanel" aria-label={t('panel.toggle')}>
      <div className="tabs pp-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'todo'} className={'tab' + (tab === 'todo' ? ' on' : '')} onClick={() => pick('todo')}>
          {t('stack.title')}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'library'} className={'tab' + (tab === 'library' ? ' on' : '')} onClick={() => pick('library')}>
          {t('lib.tab')}
        </button>
      </div>
      {tab === 'todo' ? <StackPanel onMenu={onMenu} onAdd={onAdd} /> : <LibraryPanel onMenu={onMenu} />}
    </aside>
  );
}
