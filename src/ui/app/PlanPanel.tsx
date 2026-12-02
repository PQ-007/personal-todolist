import { useRef, useState } from 'react';
import { t, type MsgKey } from '../../i18n';
import type { MenuState } from '../common/ContextMenu';
import { Glider, useSlideIn } from '../common/motion';
import { LibraryPanel } from '../stack/LibraryPanel';
import { StackPanel } from '../stack/StackPanel';

const TAB_KEY = 'planner_panel_tab';
type Tab = 'todo' | 'templates' | 'routines';
const loadTab = (): Tab => {
  try {
    const saved = localStorage.getItem(TAB_KEY);
    // "library" was the templates and routines tab before routines got their own.
    return saved === 'templates' || saved === 'library' ? 'templates' : saved === 'routines' ? 'routines' : 'todo';
  } catch {
    return 'todo';
  }
};

const TABS: { tab: Tab; label: MsgKey }[] = [
  { tab: 'todo', label: 'stack.title' },
  { tab: 'templates', label: 'lib.tab' },
  { tab: 'routines', label: 'routine.tab' },
];

/**
 * Plan mode's right panel, in three tabs: the to-dos waiting to be dragged onto the calendar,
 * the templates (one event each) and the routines (a day of events) that put new ones on it.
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
  // The next tab's content slides in from the side its tab is on.
  const ref = useRef<HTMLElement>(null);
  useSlideIn(
    ref,
    TABS.findIndex((x) => x.tab === tab),
    ':scope > :not(.pp-tabs)',
  );
  return (
    <aside ref={ref} className="planpanel" aria-label={t('panel.toggle')}>
      <div className="tabs pp-tabs" role="tablist">
        <Glider target=":scope > .on" />
        {TABS.map((x) => (
          <button key={x.tab} type="button" role="tab" aria-selected={tab === x.tab} className={'tab' + (tab === x.tab ? ' on' : '')} onClick={() => pick(x.tab)}>
            {t(x.label)}
          </button>
        ))}
      </div>
      {tab === 'todo' ? <StackPanel onMenu={onMenu} onAdd={onAdd} /> : <LibraryPanel key={tab} show={tab} onMenu={onMenu} />}
    </aside>
  );
}
