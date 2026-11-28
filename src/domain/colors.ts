import type { MsgKey } from '../i18n';

/**
 * Google Calendar's eleven event colorIds, mapped to the planner's own palette: light, soft
 * tones (each hue mixed about a third toward white). Google shows its own shades of these in
 * its apps (e.g. 5 is "Banana", 7 "Peacock").
 */
export const COLORS: Record<string, string> = {
  '11': '#ff9f9f',
  '6': '#ffca84',
  '5': '#f8d984',
  '2': '#bee494',
  '10': '#7adcb3',
  '7': '#74d9eb',
  '9': '#8db4ff',
  '1': '#bebfff',
  '3': '#c19fff',
  '4': '#ffa9da',
  '8': '#b4bbce',
};

/**
 * The same colors at full strength, for small marks that must stand out on their own (the
 * day rings in the calendars), where the soft card tones would look washed out.
 */
export const STRONG_COLORS: Record<string, string> = {
  '11': '#ff6b6b',
  '6': '#ffae42',
  '5': '#f5c542',
  '2': '#9bd65b',
  '10': '#33c98a',
  '7': '#29c4e0',
  '9': '#4f8cff',
  '1': '#9b9cff',
  '3': '#a06bff',
  '4': '#ff7ac6',
  '8': '#8c96b3',
};
export const strongColorOf = (id: string) => STRONG_COLORS[id] ?? STRONG_COLORS[DEFAULT_COLOR]!;

/** The order colors are offered in: around the color wheel, gray last. */
export const COLOR_IDS = ['11', '6', '5', '2', '10', '7', '9', '1', '3', '4', '8'];

export const COLOR_NAMES: Record<string, MsgKey> = {
  '11': 'color.red',
  '6': 'color.orange',
  '5': 'color.yellow',
  '2': 'color.lime',
  '10': 'color.green',
  '7': 'color.teal',
  '9': 'color.blue',
  '1': 'color.lavender',
  '3': 'color.purple',
  '4': 'color.pink',
  '8': 'color.gray',
};

/** Where each color's gradient ends: a neighbouring hue, so cards shade from one to the other. */
export const COLOR_ENDS: Record<string, string> = {
  '11': '#ff95bf',
  '6': '#ffa993',
  '5': '#ffca84',
  '2': '#8ddcb3',
  '10': '#6fd1db',
  '7': '#81b4ff',
  '9': '#a998ff',
  '1': '#d8beff',
  '3': '#ec9fe4',
  '4': '#ffbdbd',
  '8': '#a1a9c0',
};

export const DEFAULT_COLOR = '9';
export const colorOf = (id: string) => COLORS[id] ?? COLORS[DEFAULT_COLOR]!;
export const colorEndOf = (id: string) => (COLORS[id] ? COLOR_ENDS[id]! : COLOR_ENDS[DEFAULT_COLOR]!);

/** The CSS variables a colored element uses: `--c` and its gradient end `--c2`. */
export const colorVars = (id: string) => ({ '--c': colorOf(id), '--c2': colorEndOf(id) });

/** Every color as a menu offers it (see ContextMenu's swatches), in `COLOR_IDS` order. */
export const colorOptions = (name: (key: MsgKey) => string) =>
  COLOR_IDS.map((id) => ({ id, color: COLORS[id]!, color2: COLOR_ENDS[id], name: name(COLOR_NAMES[id]!) }));
