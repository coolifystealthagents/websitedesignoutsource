'use client';

import { useEffect } from 'react';
import { mountAcrBrowser } from './lib/contact-browser';

export function AcrClient() {
  useEffect(() => {
    const tracking = mountAcrBrowser(true);
    return tracking.disconnect;
  }, []);
  return null;
}
