import { LitElement, css, html } from "lit";
import { trafficColor } from "../format";
import { fmtMinutes, t, type Lang } from "../i18n";
import type { RouteInfo } from "../types";

/** Usual drive time as the base, traffic delay as the glowing overhang. */
export class DopTrafficBar extends LitElement {
  static properties = { route: { attribute: false }, lang: { attribute: false }, mode: { attribute: false } };
  route: RouteInfo | null = null;
  lang: Lang = "en";
  mode = "drive";

  static styles = css`
    :host {
      display: block;
    }
    .row {
      display: flex;
      justify-content: space-between;
      font-size: 0.82rem;
      margin-bottom: 5px;
    }
    .track {
      display: flex;
      height: 6px;
      border-radius: 3px;
      overflow: hidden;
      background: color-mix(in srgb, var(--dop-muted) 18%, transparent);
    }
    .base {
      background: color-mix(in srgb, var(--dop-text) 55%, transparent);
    }
    .delay {
      background: var(--c);
      box-shadow: 0 0 8px var(--c);
      animation: grow 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) both;
      transform-origin: left;
    }
    @keyframes grow {
      from {
        transform: scaleX(0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .delay {
        animation: none;
      }
    }
  `;

  render() {
    const r = this.route;
    if (!r) return html``;
    const total = Math.max(r.duration_s, 1);
    const base = (Math.min(r.static_duration_s, total) / total) * 100;
    return html`<div style="--c:${trafficColor(r.traffic_level)}">
      <div class="row"><span>${t(this.lang, this.mode === "walk" ? "trip_walk" : this.mode === "two_wheeler" ? "trip_two_wheeler" : "trip_drive", { d: fmtMinutes(r.duration_s, this.lang) })}</span><span>${r.delay_s >= 60 ? t(this.lang, "traffic_delay", { n: Math.round(r.delay_s / 60) }) : t(this.lang, "no_delay")}</span></div>
      <div class="track"><span class="base" style="width:${base}%"></span><span class="delay" style="width:${100 - base}%"></span></div>
    </div>`;
  }
}
customElements.get("dop-traffic-bar") || customElements.define("dop-traffic-bar", DopTrafficBar);
