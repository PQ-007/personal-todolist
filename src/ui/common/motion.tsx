import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Small, smooth motion for selection and navigation:
 * - `Glider`: the highlight behind a selected item glides to the next one picked, instead of jumping.
 * - `useSlideIn`: content that changes with a step (next week, previous month, another tab) slides
 *   in from the side it came from.
 * Both stay still for people who ask for reduced motion.
 */

const EASE = 'cubic-bezier(.32,.72,0,1)';
const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * A highlight behind the item `target` (a selector, from the parent) picks out. Put it first in a
 * positioned parent; it measures the item after every render, and the CSS (`.glider`) moves it there.
 */
export function Glider({ target }: { target: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  const place = () => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const on = box.querySelector<HTMLElement>(target);
    if (!on) {
      el.dataset.hidden = '';
      return;
    }
    const b = box.getBoundingClientRect();
    const r = on.getBoundingClientRect();
    // Coming back from hidden (or the first time): appear in place, don't fly in from the old spot.
    const jump = el.dataset.hidden !== undefined || el.dataset.ready === undefined;
    if (jump) el.style.transition = 'none';
    el.style.setProperty('--gx', `${r.left - b.left - box.clientLeft + box.scrollLeft}px`);
    el.style.setProperty('--gy', `${r.top - b.top - box.clientTop + box.scrollTop}px`);
    el.style.setProperty('--gw', `${r.width}px`);
    el.style.setProperty('--gh', `${r.height}px`);
    delete el.dataset.hidden;
    if (jump) {
      void el.offsetWidth; // commit the jump before motion is allowed again
      el.style.transition = '';
      el.dataset.ready = '';
    }
  };

  // After every render of the parent: the selection may have moved.
  useLayoutEffect(place);

  // The items can change size without a render (window resized, fonts loaded, the panel opening).
  useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box || typeof ResizeObserver === 'undefined') return;
    // Follows smoothly too: a resize can come in the middle of a glide (a scrollbar appearing).
    const ro = new ResizeObserver(place);
    ro.observe(box);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `place` reads the latest DOM itself
  }, []);

  return <span ref={ref} className="glider" aria-hidden="true" />;
}

/** Slides `els` in from the right (`dir` > 0, moving forward) or from the left (`dir` < 0). */
export function slideIn(els: Iterable<Element>, dir: number, distance = 28): void {
  if (!dir || reduced()) return;
  for (const el of els) {
    if (typeof (el as HTMLElement).animate !== 'function') continue;
    (el as HTMLElement).animate(
      [
        { transform: `translateX(${Math.sign(dir) * distance}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 380, easing: EASE },
    );
  }
}

/**
 * When `step` changes (a date's time, a tab's index), slides the content in from the direction it
 * moved: later comes in from the right, earlier from the left. `selector` picks what moves inside
 * `ref` (default: `ref` itself), so fixed parts like a time column can stay put.
 */
export function useSlideIn(ref: RefObject<HTMLElement | null>, step: number, selector?: string): void {
  const prev = useRef(step);
  useLayoutEffect(() => {
    const dir = Math.sign(step - prev.current);
    prev.current = step;
    const root = ref.current;
    if (!dir || !root) return;
    slideIn(selector ? root.querySelectorAll(selector) : [root], dir);
  }, [ref, step, selector]);
}
