import { useSyncExternalStore } from 'react';

/** Chrome's install prompt (Android and desktop): held until the user asks to install. */
interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

// Listened for from the start (this module loads with the app), so the event isn't missed.
globalThis.addEventListener?.('beforeinstallprompt', (e) => {
  // Keep the browser's own mini-bar from showing; the menu offers it instead.
  e.preventDefault();
  deferred = e as InstallPrompt;
  notify();
});
globalThis.addEventListener?.('appinstalled', () => {
  deferred = null;
  notify();
});

/** Shows the browser's install dialog. Resolves once the user has chosen. */
export async function installApp() {
  const e = deferred;
  if (!e) return;
  await e.prompt();
  await e.userChoice.catch(() => undefined);
  // A prompt can only be used once.
  deferred = null;
  notify();
}

/** Whether the app can be installed from here right now (not installed, and the browser offers it). */
export const useCanInstall = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => !!deferred,
  );
