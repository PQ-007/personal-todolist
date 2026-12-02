import type { CSSProperties, MouseEvent } from 'react';
import { addDays } from '../../domain/dates';
import { filterHas, matchesFilter } from '../../domain/labels';
import { MAX_SPAN, type View } from '../../domain/views';
import { fmtDate, fmtRange, getLang, LANGS, setLang, t, type Lang, type MsgKey } from '../../i18n';
import { planner, usePlanner, type Mode, type PlannerState, type SyncState } from '../../state/planner';
import type { Theme } from '../../state/settings';
import type { MenuEntry, MenuState } from '../common/ContextMenu';
import { categoryColor, categoryName } from '../common/category';
import { installApp, useCanInstall } from './install';
import { Icon, type IconName } from '../common/Icon';
import { Glider } from '../common/motion';

const SYNC_TEXT: Record<SyncState, MsgKey | null> = {
  '': null,
  loading: 'sync.loading',
  saving: 'sync.saving',
  saved: 'sync.saved',
  error: 'sync.error',
  offline: 'sync.offline',
};

const MODES: { mode: Mode; label: MsgKey; icon: IconName; key: string }[] = [
  { mode: 'focus', label: 'mode.focus', icon: 'focus', key: 'F' },
  { mode: 'plan', label: 'mode.plan', icon: 'week', key: 'P' },
];

export const VIEWS: { view: View; label: MsgKey; key: string; icon: IconName }[] = [
  { view: 'day', label: 'view.day', key: 'D', icon: 'day' },
  { view: 'workweek', label: 'view.workweek', key: 'X', icon: 'week' },
  { view: 'week', label: 'view.week', key: 'W', icon: 'week' },
  { view: 'month', label: 'view.month', key: 'M', icon: 'month' },
  { view: 'year', label: 'view.year', key: 'Y', icon: 'year' },
];

/** "October 21, 2026", "October 19 – 23, 2026" or "October 2026", in the current language. */
function rangeTitle({ view, day, range }: PlannerState): string {
  if (view === 'year') return String(day.getFullYear());
  if (view === 'month') return fmtDate(day, { year: 'numeric', month: 'long' });
  if (range.days === 1) return fmtDate(day, { year: 'numeric', month: 'long', day: 'numeric' });
  return fmtRange(range.from, addDays(range.from, range.days - 1), { year: 'numeric', month: 'long', day: 'numeric' });
}

const viewName = (view: View, span: number) =>
  view === 'day' && span > 1 ? t('view.days', { n: span }) : t(VIEWS.find((v) => v.view === view)!.label);

const MAC = /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? '');

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  onNew: () => void;
  onSettings: () => void;
  /** Opens the settings where categories are edited. */
  onCategories: () => void;
  onPalette: () => void;
  onMenu: (menu: MenuState) => void;
}

export function TopBar({ theme, onToggleTheme, onNew, onSettings, onCategories, onPalette, onMenu }: Props) {
  const state = usePlanner();
  const canInstall = useCanInstall();
  const { mode, view, span, range, sync, needAuth, settings, filter, categories, stack, stackOpen, unsent } = state;
  // The categories ticked in the filter, in the categories' order (none: everything shows).
  const shown = filter === 'all' ? [] : categories.filter((c) => filter.includes(c.id));
  const plan = mode === 'plan';
  const weekly = view === 'workweek' || view === 'week';
  const syncKey = SYNC_TEXT[sync];
  const todoCount = stack.filter((s) => matchesFilter(s, filter)).length;
  const step = (n: number) => (plan ? planner.step(n) : planner.stepDay(n));
  const menuAt = (e: MouseEvent<HTMLButtonElement>, label: string, items: MenuEntry[], alignRight = false, live?: () => MenuEntry[]) => {
    const r = e.currentTarget.getBoundingClientRect();
    onMenu({ x: alignRight ? r.right - 248 : r.left, y: r.bottom + 6, label, items, live });
  };

  const openViewMenu = (e: MouseEvent<HTMLButtonElement>) =>
    menuAt(e, t('view.label'), [
      ...VIEWS.map((v) => ({
        label: t(v.label),
        icon: v.icon,
        hint: v.key,
        checked: view === v.view && (v.view !== 'day' || span === 1),
        onSelect: () => planner.setView(v.view, v.view === 'day' ? 1 : undefined),
      })),
      { kind: 'separator' },
      {
        kind: 'chips',
        label: t('view.daysLabel'),
        value: view === 'day' ? String(span) : undefined,
        options: Array.from({ length: MAX_SPAN }, (_, i) => ({ id: String(i + 1), label: String(i + 1) })),
        onSelect: (n) => planner.setView('day', Number(n)),
      },
    ]);

  /**
   * Several categories can be ticked at once; the menu stays open while ticking and shows the
   * filter as it is now. Only the tasks already loaded are filtered.
   */
  const filterItems = (): MenuEntry[] => {
    const { filter: f, categories: cats } = planner.get();
    return [
      { label: t('filter.all'), icon: 'all', checked: f === 'all', keepOpen: true, onSelect: () => planner.setFilter('all') },
      ...cats.map((c) => ({ label: categoryName(c), color: categoryColor(c), checked: filterHas(f, c.id), keepOpen: true, onSelect: () => planner.toggleFilter(c.id) })),
      { kind: 'separator' },
      { label: t('cat.edit'), icon: 'edit', onSelect: onCategories },
    ];
  };
  const openFilterMenu = (e: MouseEvent<HTMLButtonElement>) => menuAt(e, t('filter.label'), filterItems(), false, filterItems);

  const openMoreMenu = (e: MouseEvent<HTMLButtonElement>) => {
    const prev = addDays(range.from, -7);
    menuAt(
      e,
      t('more.menu'),
      [
        // The search box is hidden on phones; this is the way there.
        { label: t('search.button'), icon: 'search', hint: MAC ? '⌘K' : 'Ctrl K', onSelect: onPalette },
        { label: t('new.task'), icon: 'plus', hint: 'C', onSelect: onNew },
        ...(plan && weekly
          ? [
              {
                label: t('week.copyPrev'),
                icon: 'copy' as const,
                hint: fmtRange(prev, addDays(prev, range.days - 1), { month: 'short', day: 'numeric' }),
                onSelect: () => void planner.copyPreviousWeek(),
              },
            ]
          : []),
        { kind: 'separator' },
        {
          kind: 'chips',
          label: t('set.language'),
          value: getLang(),
          options: (Object.keys(LANGS) as Lang[]).map((l) => ({ id: l, label: LANGS[l], title: LANGS[l] })),
          onSelect: (l) => setLang(l as Lang),
        },
        { label: t(theme === 'dark' ? 'theme.light' : 'theme.dark'), icon: theme === 'dark' ? 'sun' : 'moon', onSelect: onToggleTheme },
        { label: t('settings'), icon: 'settings', onSelect: onSettings },
        ...(canInstall ? [{ kind: 'separator' as const }, { label: t('install.app'), icon: 'download' as const, onSelect: () => void installApp() }] : []),
      ],
      true,
    );
  };

  return (
    <header className="top">
      <div className="top-row">
        <div className="modes" role="tablist" aria-label={t('mode.label')}>
          <Glider target=":scope > .on" />
          {MODES.map((m) => (
            <button
              key={m.mode}
              type="button"
              role="tab"
              aria-selected={mode === m.mode}
              className={'mode' + (mode === m.mode ? ' on' : '')}
              title={`${t(m.label)} (${m.key})`}
              aria-keyshortcuts={m.key.toLowerCase()}
              onClick={() => planner.setMode(m.mode)}
            >
              <Icon name={m.icon} size={16} />
              <span className="btn-label">{t(m.label)}</span>
            </button>
          ))}
        </div>

        <div className="nav">
          <button type="button" className="iconbtn" aria-label={t('nav.prev')} title={t('nav.prev')} aria-keyshortcuts="ArrowLeft" onClick={() => step(-1)}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" className="btn ghost today" aria-keyshortcuts="t" onClick={() => planner.setDay(new Date())}>
            {t('nav.today')}
          </button>
          <button type="button" className="iconbtn" aria-label={t('nav.next')} title={t('nav.next')} aria-keyshortcuts="ArrowRight" onClick={() => step(1)}>
            <Icon name="chevron-right" />
          </button>
        </div>
        {plan && <h1>{rangeTitle(state)}</h1>}
        <span
          className={'syncdot ' + (sync || 'idle')}
          role="status"
          title={syncKey ? t(syncKey) : undefined}
          aria-label={syncKey ? t(syncKey) : undefined}
        >
          {sync === 'error' && t('sync.error')}
          {sync === 'offline' && (unsent ? t('sync.unsent', { n: unsent }) : t('sync.offline'))}
        </span>

        <span className="sp" />

        {/* The tools, together: search, categories, view, side panel and the rest in ⋯. */}
        <div className="top-tools">
          <button
            type="button"
            className="search"
            onClick={onPalette}
            aria-label={t('search.button')}
            title={`${t('search.button')} (${MAC ? '⌘K' : 'Ctrl K'})`}
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Icon name="search" size={16} />
            <span className="btn-label">{t('search.button')}</span>
            <kbd>{MAC ? '⌘K' : 'Ctrl K'}</kbd>
          </button>

          <button
            type="button"
            className={'btn ghost filters' + (shown.length ? ' on' : '')}
            aria-haspopup="menu"
            aria-label={`${t('filter.label')}: ${shown.length ? shown.map(categoryName).join(', ') : t('filter.all')}`}
            title={shown.length ? shown.map(categoryName).join(', ') : t('filter.label')}
            style={shown.length ? ({ '--lc': categoryColor(shown[0]!) } as CSSProperties) : undefined}
            onClick={openFilterMenu}
          >
            {shown.length ? (
              <span className="filter-dots" aria-hidden="true">
                {shown.slice(0, 3).map((c) => (
                  <i key={c.id} className="lbl-dot" style={{ '--lc': categoryColor(c) } as CSSProperties} />
                ))}
              </span>
            ) : (
              <Icon name="all" size={16} />
            )}
            <span className="btn-label">
              {shown.length === 1 ? categoryName(shown[0]!) : shown.length ? t('filter.some', { n: shown.length }) : t('filter.all')}
            </span>
            <span className="chev">
              <Icon name="chevron-down" size={14} />
            </span>
          </button>

          {plan && (
            <>
              <button type="button" className="btn ghost viewmenu" aria-haspopup="menu" title={t('view.label')} onClick={openViewMenu}>
                {/* On phones the view's icon stands in for its name. */}
                <span className="viewmenu-icon">
                  <Icon name={view === 'day' && span > 1 ? 'week' : VIEWS.find((v) => v.view === view)!.icon} size={17} />
                </span>
                <span className="viewmenu-name">{viewName(view, span)}</span>
                <span className="chev">
                  <Icon name="chevron-down" size={14} />
                </span>
              </button>
              <button
                type="button"
                className={'iconbtn paneltoggle' + (stackOpen ? ' on' : '')}
                aria-label={t('panel.toggle')}
                title={`${t('panel.toggle')} (S)`}
                aria-pressed={stackOpen}
                aria-keyshortcuts="s"
                onClick={() => planner.setStackOpen(!stackOpen)}
              >
                <Icon name="panel" />
                {!stackOpen && todoCount > 0 && <span className="badge">{todoCount}</span>}
              </button>
            </>
          )}
          <button type="button" className="iconbtn" aria-label={t('more.menu')} title={t('more.menu')} aria-haspopup="menu" onClick={openMoreMenu}>
            <Icon name="more" />
          </button>
        </div>
        {plan && (
          <button type="button" className="btn primary newbtn" aria-keyshortcuts="c" aria-label={t('new.task')} title={`${t('new.task')} (C)`} onClick={onNew}>
            <Icon name="plus" size={16} />
            <span className="btn-label">{t('new.task')}</span>
          </button>
        )}
      </div>
      {settings.mode === 'google' && needAuth && (
        <div className="authbar">
          <span>{t('auth.notConnected')}</span>
          <button type="button" className="btn primary" onClick={() => void planner.connect()}>
            {t('auth.connect')}
          </button>
        </div>
      )}
    </header>
  );
}
