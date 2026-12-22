/**
 * Reads a value from `localStorage` that is only available in the browser.
 *
 * React 19 forbids calling `setState` synchronously inside an effect: it
 * triggers a cascading render on every mount. `useSyncExternalStore` is the
 * supported alternative — it gives the server a stable snapshot (avoiding a
 * hydration mismatch) and re-renders when the external store changes.
 *
 * The hook distinguishes "nothing stored" from "a value is stored": it
 * returns `null` when the key is absent, so the caller can apply its own
 * fallback (the browser language, for instance) instead of having it
 * shadowed by a hard-coded default.
 *
 * @param key localStorage key to read
 */
import { useCallback, useSyncExternalStore } from 'react';

export function useLanguageValue<T extends string>(
  key: string
): [T | null, (value: T) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined') return () => {};
      window.addEventListener('storage', onStoreChange);
      window.addEventListener('langchange', onStoreChange);
      return () => {
        window.removeEventListener('storage', onStoreChange);
        window.removeEventListener('langchange', onStoreChange);
      };
    },
    []
  );

  const getSnapshot = useCallback((): T | null => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem(key);
      return (saved as T | null) ?? null;
    } catch {
      // localStorage can throw in private mode / sandboxed iframes.
      return null;
    }
  }, [key]);

  // Server snapshot must be stable and identical to the first client render.
  // It reports "nothing stored", which is the truth on the server.
  const getServerSnapshot = useCallback((): T | null => null, []);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Ignore write failures — the cookie still carries the preference.
      }
      window.dispatchEvent(new Event('langchange'));
    },
    [key]
  );

  return [value, setValue];
}
