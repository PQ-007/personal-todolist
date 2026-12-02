import { cleanCategories, isLabel, missingBuiltins, type Category, type LabelFilter } from '../domain/labels';
import { clampSpan, type View } from '../domain/views';

export type Mode = 'demo' | 'google';

export interface Settings {
  mode: Mode;
  /** OAuth Web client ID. Defaults to VITE_GOOGLE_CLIENT_ID from .env. */
  clientId: string;
  /** "primary" or a dedicated calendar's ID, e.g. a "Tasks" calendar. */
  calendarId: string;
}

const CFG_KEY = 'planner_cfg';
const THEME_KEY = 'planner_theme';
const FILTER_KEY = 'planner_filter';
const VIEW_KEY = 'planner_view';

export const envClientId = (): string => (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() ?? '';

function read(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function write(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* storage unavailable: settings last for this session only */
  }
}

export function loadSettings(): Settings {
  const s: Settings = { mode: 'demo', clientId: '', calendarId: 'primary' };
  try {
    Object.assign(s, JSON.parse(read(CFG_KEY) ?? '{}'));
  } catch {
    /* ignore corrupt settings */
  }
  if (!s.clientId) s.clientId = envClientId();
  return s;
}

export const saveSettings = (s: Settings) => write(CFG_KEY, JSON.stringify(s));

export type Theme = 'dark' | 'light';
export const loadTheme = (): Theme => (read(THEME_KEY) === 'light' ? 'light' : 'dark');
export const saveTheme = (t: Theme) => write(THEME_KEY, t);

/** Saved as "all" or the category ids joined by commas (ids have none); one id is the older single filter. */
export const loadFilter = (): LabelFilter => {
  const ids = (read(FILTER_KEY) ?? '').split(',').filter(isLabel);
  return ids.length ? ids : 'all';
};
export const saveFilter = (f: LabelFilter) => write(FILTER_KEY, f === 'all' ? 'all' : f.join(','));

const CATEGORIES_KEY = 'planner_categories';
/** Which set of built-in categories a saved list has been given (2: the ten of BUILTIN_CATEGORIES). */
const CATEGORIES_VERSION_KEY = 'planner_categories_v';
const CATEGORIES_VERSION = '2';

export const saveCategories = (list: Category[]) => {
  write(CATEGORIES_KEY, JSON.stringify(list));
  write(CATEGORIES_VERSION_KEY, CATEGORIES_VERSION);
};

/**
 * The categories, as edited in Settings; the built-in ones until then. A list saved before the
 * newer built-in categories existed gets them added once; deleting them afterwards sticks.
 */
export function loadCategories(): Category[] {
  try {
    const raw = read(CATEGORIES_KEY);
    if (raw == null) return cleanCategories(undefined);
    const list = cleanCategories(JSON.parse(raw));
    if (read(CATEGORIES_VERSION_KEY) !== CATEGORIES_VERSION) {
      const next = [...list, ...missingBuiltins(list)];
      saveCategories(next);
      return next;
    }
    return list;
  } catch {
    return cleanCategories(undefined);
  }
}

const VIEWS: View[] = ['day', 'workweek', 'week', 'month', 'year'];
export function loadView(): { view: View; span: number } {
  try {
    const v = JSON.parse(read(VIEW_KEY) ?? '{}') as { view?: View; span?: number };
    return { view: v.view && VIEWS.includes(v.view) ? v.view : 'workweek', span: clampSpan(v.span ?? 1) };
  } catch {
    return { view: 'workweek', span: 1 };
  }
}
export const saveView = (v: { view: View; span: number }) => write(VIEW_KEY, JSON.stringify(v));

const STACK_OPEN_KEY = 'planner_stack_open';
/** The side panel starts open on wide screens (on narrow ones it would cover the calendar). */
export const loadStackOpen = () => {
  const saved = read(STACK_OPEN_KEY);
  return saved ? saved === '1' : (globalThis.innerWidth ?? 1280) > 980;
};
export const saveStackOpen = (open: boolean) => write(STACK_OPEN_KEY, open ? '1' : '0');

const MODE_KEY = 'planner_mode';
/** The app opens in focus mode unless the user last left it in plan mode. */
export const loadMode = (): 'focus' | 'plan' => (read(MODE_KEY) === 'plan' ? 'plan' : 'focus');
export const saveMode = (m: 'focus' | 'plan') => write(MODE_KEY, m);
