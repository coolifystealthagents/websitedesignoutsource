import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function setupLibraryMotion(root: HTMLElement) {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const guide = root.querySelector('.lx-guide');
    const copy = root.querySelector('.lx-guide-copy');
    const title = root.querySelector('.lx-guide-title');
    if (guide && copy) {
      gsap.from(copy, { y: 18, duration: .7, scrollTrigger: { trigger: guide, start: 'top 85%' } });
    }
    if (window.innerWidth > 1100 && title && copy) {
      ScrollTrigger.create({ trigger: title, start: 'top 140px', endTrigger: copy, end: 'bottom 310px', pin: true, pinSpacing: false });
    }
  });
  return () => mm.revert();
}
