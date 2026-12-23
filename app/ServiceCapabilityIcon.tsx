import type { ReactNode } from "react";

const shapes: Record<string, ReactNode> = {
  check: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/></>,
  clipboard: <><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 11h6m-6 4h6m-6 3h3"/></>,
  code: <><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18"/></>,
  layout: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/></>,
  monitor: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/></>,
};

const serviceIcons: Record<string, string> = {
  "website-ui-design": "layout",
  "nextjs-website-development": "code",
  "wordpress-website-builds": "monitor",
  "A brief with a point of view": "clipboard",
  "Design that survives the build": "layout",
  "A handoff you can own": "check"
};

export function ServiceCapabilityIcon({ item }: { item: string }) {
  const shape = shapes[serviceIcons[item]];
  if (!shape) return null;
  return (
    <svg data-home-service-icon="" aria-hidden="true" focusable="false"
      width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      style={{ width: 24, height: 24, flex: "0 0 24px", marginTop: 1 }}>
      {shape}
    </svg>
  );
}
