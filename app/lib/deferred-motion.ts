import { useEffect, type RefObject } from 'react';

type MotionSetup = (root: HTMLElement) => Promise<() => void>;

export function useDeferredMotion(
  ref: RefObject<HTMLElement | null>,
  rootSelector: string,
  targetSelector: string,
  setup: MotionSetup,
) {
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(rootSelector);
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = root.querySelector(targetSelector);
    if (!target) return;

    let disposed = false;
    let started = false;
    let cleanup: (() => void) | undefined;
    async function start(element: HTMLElement) {
      if (started || disposed) return;
      started = true;
      observer.disconnect();
      const revert = await setup(element);
      if (disposed) revert();
      else cleanup = revert;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        void start(root).catch(error => console.error('Could not initialize page motion', error));
      }
    }, { rootMargin: '300px 0px' });
    observer.observe(target);
    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
    };
  }, [ref, rootSelector, targetSelector, setup]);
}
