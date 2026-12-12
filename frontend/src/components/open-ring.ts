import { LitElement, css, html, svg } from "lit";
import { ringFraction } from "../format";
import { cuisineIcon } from "../icons";
import type { HoursSnapshot } from "../types";

/** The signature element: a lit ring showing how much of today's opening is left. */
export class DopOpenRing extends LitElement {
  static properties = { hours: { attribute: false }, icon: {}, size: { type: Number }, label: { attribute: false } };
  hours: HoursSnapshot | null = null;
  icon = "restaurant";
  size = 52;
  label = "";

  static styles = css`
    :host {
      display: inline-block;
      flex: none;
    }
    .ring {
      position: relative;
      display: grid;
      place-items: center;
      color: var(--dop-muted);
    }
    svg.track {
      position: absolute;
      inset: 0;
      transform: rotate(-90deg);
    }
    circle {
      fill: none;
      stroke-width: 3.2;
      stroke-linecap: round;
    }
    .bg {
      stroke: color-mix(in srgb, var(--dop-muted) 22%, transparent);
    }
    .fg {
      stroke: var(--c, var(--dop-muted));
      transition: stroke-dashoffset 900ms cubic-bezier(0.2, 0.8, 0.2, 1);
      filter: drop-shadow(0 0 4px var(--c, transparent));
    }
    .glyph {
      width: 52%;
      height: 52%;
      color: var(--c, var(--dop-muted));
    }
    .s-open,
    .s-special_hours_today {
      --c: var(--dop-green);
    }
    .s-closing_soon,
    .s-opens_soon {
      --c: var(--dop-amber);
    }
    .s-closed,
    .s-temporarily_closed,
    .s-permanently_closed {
      --c: var(--dop-red);
      opacity: 0.75;
    }
    .s-closed .glyph,
    .s-unknown .glyph {
      color: var(--dop-muted);
    }
    .s-open .fg,
    .s-special_hours_today .fg {
      animation: breathe 3.6s ease-in-out infinite;
    }
    @keyframes breathe {
      50% {
        filter: drop-shadow(0 0 9px var(--c));
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .fg {
        animation: none !important;
        transition: none;
      }
    }
  `;

  render() {
    const status = this.hours?.status ?? "unknown";
    const r = 22;
    const c = 2 * Math.PI * r;
    const f = status === "opens_soon" ? 0.08 : ringFraction(this.hours);
    return html`<div class="ring s-${status}" style="width:${this.size}px;height:${this.size}px" role="img" aria-label=${this.label || status.replace(/_/g, " ")}>
      ${svg`<svg class="track" viewBox="0 0 50 50" width="100%" height="100%"><circle class="bg" cx="25" cy="25" r=${r}></circle><circle class="fg" cx="25" cy="25" r=${r} stroke-dasharray=${c} stroke-dashoffset=${c * (1 - f)}></circle></svg>`}
      <span class="glyph">${cuisineIcon(this.icon)}</span>
    </div>`;
  }
}
customElements.get("dop-open-ring") || customElements.define("dop-open-ring", DopOpenRing);
