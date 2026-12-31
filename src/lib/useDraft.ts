'use client';

import { useEffect, useRef, useState } from 'react';

const PREFIX = 'b2-draft:';
// Drafts hold personal details, so they are not kept for ever.
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

export function clearAllDrafts() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage is blocked; there is nothing to clear.
  }
}

/**
 * Keeps what was typed in a form until it is saved.
 * Call clear() after a successful save. Never pass passwords or PINs.
 * `enabled` is for add forms only, so an old draft cannot overwrite a record being edited.
 */
export function useDraft<T extends object>(
  name: string,
  value: T,
  setValue: (value: T) => void,
  enabled = true
) {
  const key = PREFIX + name;
  // The untouched form. Nothing is stored until it differs from this.
  const baseline = useRef<string | null>(null);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    if (!enabled) {
      baseline.current = null;
      return;
    }
    baseline.current = JSON.stringify(value);
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (saved && Date.now() - saved.at < KEEP_MS) {
        setValue({ ...value, ...saved.value });
        setRestored(true);
      } else {
        localStorage.removeItem(key);
      }
    } catch {
      // No storage or a broken draft: start with the empty form.
    }
    // Restore once each time the form opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key]);

  useEffect(() => {
    if (!enabled || baseline.current === null) return;
    const json = JSON.stringify(value);
    if (json === baseline.current) return;
    try {
      localStorage.setItem(key, JSON.stringify({ at: Date.now(), value }));
    } catch {
      // Storage is full or blocked: the form still works.
    }
  }, [enabled, key, value]);

  const clear = () => {
    if (!enabled) return;
    baseline.current = JSON.stringify(value);
    setRestored(false);
    try {
      localStorage.removeItem(key);
    } catch {
      // Nothing to remove.
    }
  };

  return { clear, restored };
}
