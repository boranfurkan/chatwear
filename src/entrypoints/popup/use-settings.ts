import { useCallback, useEffect, useRef, useState } from 'react';
import { loadSettings, saveSettings, watchSettings, type Settings } from '../../core/settings';

/** Sync storage allows about two writes a second over a minute, so a dragged slider is saved on a short delay. */
const SAVE_DELAY = 200;

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const latest = useRef<Settings | null>(null);
  const pending = useRef<Settings | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback((next: Settings) => {
    latest.current = next;
    setSettings(next);
  }, []);

  useEffect(() => {
    void loadSettings().then(show);
    return watchSettings((next) => {
      // While a save is queued, the stored value is older than what's on screen.
      if (!pending.current) show(next);
    });
  }, [show]);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const next = pending.current;
    if (!next) return;
    void saveSettings(next).finally(() => {
      if (pending.current === next) pending.current = null;
    });
  }, []);

  // The popup closes the moment focus leaves it; whatever is queued is saved on the way out.
  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [flush]);

  const update = useCallback(
    (change: (current: Settings) => Settings) => {
      if (!latest.current) return;
      const next = change(latest.current);
      pending.current = next;
      show(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_DELAY);
    },
    [flush, show],
  );

  return [settings, update] as const;
}
