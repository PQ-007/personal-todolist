import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Icon, type IconName } from './Icon';

export type MenuEntry =
  | {
      kind?: 'item';
      label: string;
      icon?: IconName;
      /** A CSS color shown as a dot where the icon goes (e.g. a category). */
      color?: string;
      /** Shortcut hint shown on the right, e.g. "Ctrl+C". */
      hint?: string;
      /** Set for on/off items (shown with a check mark). */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      /** Picking it leaves the menu open (e.g. ticking several categories); see `MenuState.live`. */
      keepOpen?: boolean;
      onSelect: () => void;
    }
  | { kind: 'separator' }
  /** A row of small buttons, e.g. a number of days. */
  | { kind: 'chips'; label: string; value?: string; options: { id: string; label: string; title?: string }[]; onSelect: (id: string) => void }
  /** Small wrapping pills with a color dot each (e.g. categories); clicking the chosen one again unsets it. */
  | { kind: 'pills'; label: string; value?: string; options: { id: string; label: string; color?: string }[]; onSelect: (id: string) => void }
  /** A row of color swatches; `options` maps an id to its CSS color and accessible name. */
  | { kind: 'swatches'; label: string; value: string; options: { id: string; color: string; color2?: string; name: string }[]; onSelect: (id: string) => void };

export interface MenuState {
  x: number;
  y: number;
  label: string;
  items: MenuEntry[];
  /** The items as they are now, read on every render, so a menu left open shows what its items changed. */
  live?: () => MenuEntry[];
}

const EDGE = 8;

/**
 * A right-click menu at (x, y), kept inside the viewport. Arrow keys move between items,
 * Enter picks one, and Escape, a click elsewhere, scrolling or resizing close it.
 * Focus returns to whatever had it before.
 */
export function ContextMenu({ menu, onClose }: { menu: MenuState; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: menu.x, top: menu.y });

  useLayoutEffect(() => {
    const r = ref.current!.getBoundingClientRect();
    setPos({
      left: Math.max(EDGE, Math.min(menu.x, innerWidth - r.width - EDGE)),
      top: Math.max(EDGE, Math.min(menu.y, innerHeight - r.height - EDGE)),
    });
  }, [menu.x, menu.y]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('.ctxitem:not([disabled])')?.focus();
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const close = () => onClose();
    document.addEventListener('pointerdown', onDown, true);
    addEventListener('resize', close);
    addEventListener('blur', close);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      removeEventListener('resize', close);
      removeEventListener('blur', close);
      document.removeEventListener('scroll', close, true);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [onClose]);

  const onKeyDown = (e: KeyboardEvent) => {
    const items = [...ref.current!.querySelectorAll<HTMLElement>('[role^=menuitem]:not([disabled])')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const move: Record<string, number> = {
      ArrowDown: i + 1,
      ArrowUp: i - 1,
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: items.length - 1,
    };
    if (e.key in move) {
      e.preventDefault();
      items[(move[e.key]! + items.length) % items.length]?.focus();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      ref={ref}
      className="ctxmenu"
      role="menu"
      aria-label={menu.label}
      style={pos}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      {(menu.live?.() ?? menu.items).map((item, i) => {
        if (item.kind === 'separator') return <div key={i} className="ctxsep" role="separator" />;
        if (item.kind === 'chips') {
          return (
            <div key={i} className="ctxchips" role="group" aria-label={item.label}>
              <span className="ctxchips-label">{item.label}</span>
              <div className="ctxchips-row" style={{ '--n': item.options.length } as CSSProperties}>
                {item.options.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={o.id === item.value}
                    aria-label={o.title}
                    title={o.title}
                    className={'ctxchip' + (o.id === item.value ? ' on' : '')}
                    onClick={() => {
                      onClose();
                      item.onSelect(o.id);
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          );
        }
        if (item.kind === 'pills') {
          return (
            <div key={i} className="ctxpills" role="group" aria-label={item.label}>
              {item.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={o.id === item.value}
                  className={'ctxpill' + (o.id === item.value ? ' on' : '')}
                  style={o.color ? ({ '--pc': o.color } as CSSProperties) : undefined}
                  onClick={() => {
                    onClose();
                    item.onSelect(o.id);
                  }}
                >
                  {o.color && <i className="ctxpill-dot" aria-hidden="true" />}
                  {o.label}
                </button>
              ))}
            </div>
          );
        }
        if (item.kind === 'swatches') {
          return (
            // At most six to a row, so each keeps room for its selection ring.
            <div key={i} className="ctxswatches" role="group" aria-label={item.label} style={{ '--n': Math.ceil(item.options.length / Math.ceil(item.options.length / 6)) } as CSSProperties}>
              {item.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={o.id === item.value}
                  aria-label={o.name}
                  title={o.name}
                  className={'ctxsw' + (o.id === item.value ? ' on' : '')}
                  style={{ '--c': o.color, '--c2': o.color2 } as CSSProperties}
                  onClick={() => {
                    onClose();
                    item.onSelect(o.id);
                  }}
                />
              ))}
            </div>
          );
        }
        const checkable = item.checked !== undefined;
        return (
          <button
            key={i}
            type="button"
            role={checkable ? 'menuitemcheckbox' : 'menuitem'}
            aria-checked={checkable ? item.checked : undefined}
            className={'ctxitem' + (item.danger ? ' danger' : '')}
            disabled={item.disabled}
            onClick={() => {
              if (!item.keepOpen) onClose();
              item.onSelect();
            }}
          >
            <span className="ctxicon">
              {item.color ? <i className="ctxdot" style={{ background: item.color }} /> : item.icon && <Icon name={item.icon} size={16} />}
            </span>
            <span className="ctxlabel">{item.label}</span>
            {checkable ? (
              <span className="ctxcheck">{item.checked && <Icon name="check" size={15} />}</span>
            ) : (
              item.hint && <kbd>{item.hint}</kbd>
            )}
          </button>
        );
      })}
    </div>
  );
}
