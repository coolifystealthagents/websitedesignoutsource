'use client';
import { useCallback, useRef } from 'react';
import { useDeferredMotion } from './lib/deferred-motion';

export function RefreshMotion({ theme }: { theme: string }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const setup = useCallback(async (root: HTMLElement) => {
    const { setupRefreshMotion } = await import('./refresh-motion-runtime');
    return setupRefreshMotion(root, theme);
  }, [theme]);
  useDeferredMotion(anchor, '.rf-experience', '.rf-method, .rf-team-section, .rf-card-photo', setup);
  return <span ref={anchor} hidden />;
}
