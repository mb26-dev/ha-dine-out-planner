import { svg, type SVGTemplateResult } from "lit";

/* Own single-weight line icons, 24x24, stroke = currentColor. */
const P = (d: SVGTemplateResult) =>
  svg`<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const ICONS: Record<string, SVGTemplateResult> = {
  restaurant: P(svg`<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1.5-3 4-3 7h3"/>`),
  italian: P(svg`<path d="M3 12h18a9 6 0 0 1-18 0Z"/><path d="M8 12c0-3 2-4 4-4s4 1 4 4M12 8V4M9 5l3 3 3-3"/>`),
  pizza: P(svg`<path d="M12 21 3.5 6.5a12 12 0 0 1 17 0Z"/><circle cx="10" cy="10" r="1.2"/><circle cx="14" cy="13" r="1.2"/><circle cx="12" cy="16.5" r="1"/>`),
  thai: P(svg`<path d="M3 11h18a9 7 0 0 1-18 0Z"/><path d="M7 11c1-2 2-2 3 0s2 2 3 0 2-2 3 0M14 3l6 6M17 2l5 5"/>`),
  chinese: P(svg`<path d="M3 11h18a9 7 0 0 1-18 0Z"/><path d="M8 11V8h8v3M12 8V5"/>`),
  japanese: P(svg`<rect x="4" y="9" width="16" height="7" rx="3.5"/><circle cx="8" cy="12.5" r="1.4"/><circle cx="12" cy="12.5" r="1.4"/><circle cx="16" cy="12.5" r="1.4"/><path d="M6 19h12"/>`),
  sushi: P(svg`<ellipse cx="12" cy="9" rx="7" ry="3"/><path d="M5 9v6c0 1.7 3.1 3 7 3s7-1.3 7-3V9"/><ellipse cx="12" cy="9" rx="3" ry="1.2"/>`),
  indian: P(svg`<path d="M4 13h16l-2 5H6Z"/><path d="M9 10c0-2 1.5-2 1.5-4M13.5 10c0-2 1.5-2 1.5-4"/>`),
  mexican: P(svg`<path d="M3 17a9 9 0 0 1 18 0Z"/><path d="M7 14c1-1 2 0 3-1s2 0 3-1 2 0 3-1"/>`),
  spanish: P(svg`<ellipse cx="12" cy="14" rx="9" ry="5"/><path d="M3 14h18M8 12l1.5 1M14 11l2 1.5M11 15.5l1 .8"/>`),
  french: P(svg`<path d="M4 15c2-6 14-6 16 0-3 3-13 3-16 0Z"/><path d="M8 13c1-2 7-2 8 0"/>`),
  korean: P(svg`<path d="M4 10h16l-1.5 8h-13Z"/><path d="M8 7c2-2 6-2 8 0M12 10v8"/>`),
  vietnamese: P(svg`<path d="M3 12h18a9 7 0 0 1-18 0Z"/><path d="M8 12c0-2 1-3 2-3M16 12c0-2-1-3-2-3M12 5v3"/>`),
  seafood: P(svg`<path d="M3 12c3-5 10-6 15 0-5 6-12 5-15 0Z"/><path d="m18 12 3-3v6Z"/><circle cx="8" cy="11" r=".8"/>`),
  steak: P(svg`<path d="M5 9c2-5 12-5 14 1 1 4-2 9-8 8-5-1-7-5-6-9Z"/><circle cx="14" cy="10" r="2"/>`),
  burger: P(svg`<path d="M4 10a8 5 0 0 1 16 0Z"/><path d="M3.5 13h17M4 16h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/>`),
  vegetarian: P(svg`<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14Z"/><path d="M5 19 13 11"/>`),
  cafe: P(svg`<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3c0 2 1 2 1 4M12 3c0 2 1 2 1 4"/>`),
  bakery: P(svg`<path d="M4 15c0-5 3-9 8-9s8 4 8 9c-2 2-14 2-16 0Z"/><path d="M9 8.5 10 15M15 8.5 14 15"/>`),
  bar: P(svg`<path d="M5 4h14l-7 8Z"/><path d="M12 12v8M8 20h8M15 7l3-4"/>`),
};

export function cuisineIcon(name: string | undefined): SVGTemplateResult {
  return ICONS[name ?? ""] ?? ICONS.restaurant;
}

export const ICON = {
  heart: (filled: boolean) =>
    P(svg`<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill=${filled ? "currentColor" : "none"}/>`),
  car: P(svg`<path d="M4 15v-3l2-5h12l2 5v3M4 15h16v3h-3v-2H7v2H4Z"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>`),
  pin: P(svg`<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11Z"/><circle cx="12" cy="10" r="2"/>`),
  nav: P(svg`<path d="m3 11 18-8-8 18-2-8Z"/>`),
  phone: P(svg`<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>`),
  calendar: P(svg`<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>`),
  search: P(svg`<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>`),
  star: P(svg`<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" fill="currentColor" stroke="none"/>`),
  map: P(svg`<path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2Z"/><path d="M9 4v14M15 6v14"/>`),
  close: P(svg`<path d="M6 6l12 12M18 6 6 18"/>`),
};
