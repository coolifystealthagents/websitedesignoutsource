const HONEYPOTS = new Set(['websiteConfirm', 'website_confirm', 'website_url', 'company_homepage']);
const CTA_SELECTOR = 'a[href],button:not([type="submit"]),[role="button"]';
const BOOKING_SELECTOR = 'iframe[src*="oncehub.com"],iframe[src*="scheduleonce.com"]';
const TRACKABLE_SELECTOR = `${CTA_SELECTOR},${BOOKING_SELECTOR}`;

type TrackerWindow = Window & { acrTracker?: unknown };

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'action';
}

export function afterContactPaint(task: () => void) {
  let called = false;
  let idle: number | undefined;
  let timer = window.setTimeout(run, 200);
  const frame = window.requestAnimationFrame(() => {
    window.clearTimeout(timer);
    if (typeof window.requestIdleCallback === 'function') {
      idle = window.requestIdleCallback(run, { timeout: 100 });
    } else {
      timer = window.setTimeout(run, 0);
    }
  });
  function cancel() {
    called = true;
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    if (idle !== undefined) window.cancelIdleCallback(idle);
  }
  function run() {
    if (called) return;
    cancel();
    task();
  }
  return cancel;
}

export function mountAcrBrowser(deferCtas = false) {
  const labelCtas = () => {
    const used = new Set<string>();
    document.querySelectorAll<HTMLElement>(CTA_SELECTOR).forEach(element => {
      if (element.closest('form') || element.id.startsWith('cta-')) {
        if (element.id) used.add(element.id);
        return;
      }
      const scope = element.closest('header') ? 'global-header'
        : element.closest('footer') ? 'global-footer'
        : slug(location.pathname === '/' ? 'home' : location.pathname);
      const raw = slug(element.textContent || element.getAttribute('aria-label') || element.getAttribute('href') || 'action');
      let id = `cta-${scope}-${raw}`;
      let suffix = 2;
      while (used.has(id) || document.getElementById(id)) id = `cta-${scope}-${raw}-${suffix++}`;
      element.id = id;
      used.add(id);
    });
    document.querySelectorAll<HTMLIFrameElement>(BOOKING_SELECTOR).forEach(frame => {
      const wrapper = frame.parentElement;
      if (wrapper && !wrapper.dataset.acrTrack) wrapper.dataset.acrTrack = 'contact-booking-iframe';
    });
  };

  let observer: MutationObserver | undefined;
  const startLabels = () => {
    if (observer) return;
    document.removeEventListener('pointerdown', startLabels, true);
    document.removeEventListener('keydown', startLabels, true);
    labelCtas();
    observer = new MutationObserver(records => {
      const addedTrackable = records.some(record => Array.from(record.addedNodes).some(node =>
        node instanceof Element && (node.matches(TRACKABLE_SELECTOR) || node.querySelector(TRACKABLE_SELECTOR))
      ));
      if (addedTrackable) labelCtas();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  const cancelLabels = deferCtas ? afterContactPaint(startLabels) : undefined;
  if (deferCtas) {
    document.addEventListener('pointerdown', startLabels, { capture: true, once: true });
    document.addEventListener('keydown', startLabels, { capture: true, once: true });
  } else {
    startLabels();
  }

  async function submit(event: SubmitEvent) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.dataset.acrManaged === 'react') return;
    const action = new URL(form.action || location.href, location.href);
    if (form.method.toLowerCase() !== 'post' || action.origin !== location.origin || action.pathname !== '/api/contact') return;
    event.preventDefault();
    if (form.dataset.acrHandled === '1') return;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    for (const key of HONEYPOTS) if (String(data.get(key) || '')) return;
    form.dataset.acrHandled = '1';
    const controls = Array.from(form.querySelectorAll<HTMLButtonElement | HTMLInputElement>('[type="submit"]'));
    controls.forEach(control => {
      control.disabled = true;
      control.setAttribute('aria-busy', 'true');
    });
    try {
      const encoded = new URLSearchParams();
      for (const [key, value] of data.entries()) if (typeof value === 'string') encoded.append(key, value);
      const response = await fetch(action, { method: 'POST', body: encoded, headers: { Accept: 'application/json' } });
      const receipt = await response.json().catch(() => null);
      if (!response.ok || !(receipt?.ok === true || receipt?.accepted === true || receipt?.success === true)) {
        throw new Error('site lead backend rejected submission');
      }
      // Keep the existing native submit tracking and accepted-lead destination.
      for (let i = 0; i < 20 && !(window as TrackerWindow).acrTracker; i++) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      location.assign('/thank-you?lead=accepted');
    } catch (error) {
      console.error('[contact-form] submission failed', error);
      form.dataset.acrHandled = '0';
      controls.forEach(control => {
        control.disabled = false;
        control.removeAttribute('aria-busy');
      });
      alert('We could not send your request. Please try again.');
    }
  }

  document.addEventListener('submit', submit, true);
  return {
    startLabels,
    disconnect() {
      cancelLabels?.();
      observer?.disconnect();
      document.removeEventListener('pointerdown', startLabels, true);
      document.removeEventListener('keydown', startLabels, true);
      document.removeEventListener('submit', submit, true);
    },
  };
}
