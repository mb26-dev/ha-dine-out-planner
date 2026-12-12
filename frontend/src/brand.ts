import { html } from "lit";

/** Illustrated brand icons served by the integration from /dine_out_planner/icons/. */
export type BrandIcon =
  | "breakfast-coffee" | "closed-later" | "dine-out" | "dinner-evening" | "drive-parking" | "ideal-dining"
  | "indoor-cozy" | "lunch-sun" | "open-now" | "outdoor-terrace" | "reservation-booked" | "restaurant-pin"
  | "seafood-grill" | "street-food" | "walking-distance" | "weather-breeze";

export const BRAND_BASE = "/dine_out_planner/icons/";

export function brandIcon(name: BrandIcon, size = 20, cls = "bi") {
  return html`<img class=${cls} src=${`${BRAND_BASE}${name}.svg`} width=${size} height=${size} alt="" aria-hidden="true" loading="lazy" decoding="async" />`;
}
