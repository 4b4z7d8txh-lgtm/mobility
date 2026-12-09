import { useEffect, useRef, useState } from 'react';

/** Keep the screen awake while `active` is true (re-acquired when the tab becomes visible again). */
export function useWakeLock(active: boolean) {
  const lock = useRef<WakeLockSentinel | null>(null);
  const [held, setHeld] = useState(false);
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    if (!supported || !active) return;
    let cancelled = false;
    const acquire = async () => {
      try {
        if (document.visibilityState !== 'visible') return;
        const l = await navigator.wakeLock.request('screen');
        if (cancelled) return void l.release();
        lock.current = l;
        setHeld(true);
        l.addEventListener('release', () => setHeld(false));
      } catch {
        setHeld(false);
      }
    };
    acquire();
    const onVis = () => document.visibilityState === 'visible' && acquire();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      lock.current?.release().catch(() => {});
      lock.current = null;
      setHeld(false);
    };
  }, [active, supported]);

  return { supported, held };
}
