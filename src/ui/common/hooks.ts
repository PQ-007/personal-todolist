import { useEffect, useState, useSyncExternalStore } from 'react';

/** The current time, updated every minute (for the now-line and "today"). */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Whether a CSS media query matches, kept up to date (e.g. "(max-width: 720px)" for phones). */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (fn) => {
      const m = globalThis.matchMedia?.(query);
      m?.addEventListener('change', fn);
      return () => m?.removeEventListener('change', fn);
    },
    () => globalThis.matchMedia?.(query).matches ?? false,
  );
}
