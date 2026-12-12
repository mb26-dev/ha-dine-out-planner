import { LitElement, css, html, nothing } from "lit";
import { fmtCountdown, fmtTime, safeImage } from "../format";
import { cleanEvent, cleanFav } from "../sanitize";
import { brandIcon, type BrandIcon } from "../brand";
import { intlLocale, t, type Lang } from "../i18n";
import { ICON } from "../icons";
import { theme } from "../styles/theme";
import type { FavouriteState, NextEvent } from "../types";
import "./traffic-bar";

const DAY_MS = 24 * 3600e3;

/** Illustration for the meal: breakfast before 11, lunch until 16, dinner after. */
export function mealIcon(hour: number): BrandIcon {
  if (hour < 11) return "breakfast-coffee";
  if (hour < 16) return "lunch-sun";
  return "dinner-evening";
}

function localHour(iso: string, tz?: string): number {
  const h = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: tz }).format(new Date(iso));
  return Number.parseInt(h, 10) % 24;
}

export class DopEventBanner extends LitElement {
  static properties = {
    event: { attribute: false },
    fav: { attribute: false },
    photo: { attribute: false },
    timeZone: { attribute: false },
    lang: { attribute: false },
    travelMode: { attribute: false },
    _now: { state: true },
  };
  event: NextEvent | null = null;
  fav: FavouriteState | null = null;
  photo: string | null = null;
  timeZone?: string;
  lang: Lang = "en";
  travelMode = "drive";
  _now = Date.now();
  private _timer?: number;

  connectedCallback() {
    super.connectedCallback();
    this._timer = window.setInterval(() => (this._now = Date.now()), 30000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
  }

  static styles = [
    theme,
    css`
      :host([hidden]) {
        display: none;
      }
      .banner {
        position: relative;
        overflow: hidden;
        border-radius: var(--dop-radius-lg);
        border: 1px solid var(--dop-glass-edge);
        background: radial-gradient(120% 140% at 0% 0%, var(--dop-gold-soft), transparent 60%), var(--dop-glass);
        padding: 18px;
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 18px;
        align-items: center;
        isolation: isolate;
      }
      .bg {
        position: absolute;
        inset: 0;
        z-index: -1;
        background-size: cover;
        background-position: center;
        opacity: 0.22;
        filter: blur(6px) saturate(1.2);
        transform: scale(1.1);
      }
      .count {
        position: relative;
        width: 104px;
        height: 104px;
        display: grid;
        place-items: center;
        text-align: center;
      }
      .count svg {
        position: absolute;
        inset: 0;
        transform: rotate(-90deg);
      }
      .count circle {
        fill: none;
        stroke-width: 4;
      }
      .count .bg-c {
        stroke: color-mix(in srgb, var(--dop-muted) 20%, transparent);
      }
      .count .fg-c {
        stroke: var(--dop-gold);
        stroke-linecap: round;
        filter: drop-shadow(0 0 6px var(--dop-gold));
      }
      .big {
        font-family: var(--dop-serif);
        font-size: 1.7rem;
        font-weight: 600;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }
      .small {
        font-size: 0.72rem;
        color: var(--dop-muted);
        margin-top: 4px;
      }
      .info {
        max-width: 560px;
      }
      h2 {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0;
        font-family: var(--dop-serif);
        font-weight: 600;
        font-size: 1.4rem;
        line-height: 1.2;
      }
      .when {
        color: var(--dop-muted);
        font-size: 0.86rem;
        margin: 2px 0 10px;
      }
      .pill {
        display: inline-flex;
        gap: 6px;
        align-items: center;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.82rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--c) 18%, transparent);
        color: var(--c);
        margin-bottom: 12px;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
      }
      .actions svg {
        width: 16px;
        height: 16px;
      }
      .alts {
        grid-column: 1 / -1;
        display: flex;
        gap: 8px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        padding-bottom: 2px;
      }
      .alts span {
        color: var(--dop-muted);
        font-size: 0.82rem;
        align-self: center;
        white-space: nowrap;
      }
      .alt {
        scroll-snap-align: start;
        border-radius: var(--dop-radius-md);
        border: 1px solid color-mix(in srgb, var(--dop-green) 45%, transparent);
        padding: 8px 12px;
        background: color-mix(in srgb, var(--dop-green) 10%, transparent);
        cursor: pointer;
        white-space: nowrap;
      }
      @container (max-width: 420px) {
        .banner {
          grid-template-columns: 1fr;
          justify-items: start;
        }
      }
    `,
  ];

  private _focus(pid: string) {
    this.dispatchEvent(new CustomEvent("focus-place", { detail: pid, bubbles: true, composed: true }));
  }

  private _shown(): boolean {
    const e = cleanEvent(this.event);
    if (!e) return false;
    const start = new Date(e.start).getTime();
    return !(start - this._now > DAY_MS || new Date(e.end).getTime() < this._now);
  }

  willUpdate() {
    // An empty banner must not take a slot (and a gap) in the card's layout.
    this.toggleAttribute("hidden", !this._shown());
  }

  render() {
    const e = cleanEvent(this.event);
    if (!e) return nothing;
    const photo = safeImage(this.photo);
    const start = new Date(e.start).getTime();
    if (start - this._now > DAY_MS || new Date(e.end).getTime() < this._now) return nothing;
    const tz = this.timeZone;
    const lang = this.lang;
    const leave = e.leave_by ? new Date(e.leave_by) : null;
    const span = 3 * 3600e3;
    const frac = leave ? Math.max(0, Math.min(1, (leave.getTime() - this._now) / span)) : 0;
    const r = 46;
    const circ = 2 * Math.PI * r;
    let pill: { c: string; text: string };
    switch (e.status) {
      case "closed":
        pill = { c: "var(--dop-red)", text: `⛔ ${t(lang, "pill_closed")}` };
        break;
      case "closes_early": {
        const after = e.closes_at ? Math.round((new Date(e.closes_at).getTime() - start) / 60000) : 0;
        pill = { c: "var(--dop-amber)", text: `⚠ ${t(lang, "pill_closes_early", { t: fmtTime(e.closes_at, tz), n: after })}` };
        break;
      }
      case "special_hours":
        pill = { c: "var(--dop-amber)", text: `⚠ ${t(lang, "pill_special")}` };
        break;
      case "unknown":
        pill = { c: "var(--dop-muted)", text: t(lang, "hours_not_listed") };
        break;
      default:
        pill = { c: "var(--dop-green)", text: `✅ ${t(lang, "pill_open")}` };
    }
    const reserve = this.fav ? cleanFav(this.fav).links : null;
    return html`<section class="banner" aria-label=${t(lang, "next_dine_out")}>
      ${photo ? html`<div class="bg" style="background-image:url('${photo}')"></div>` : nothing}
      <div class="count">
        <svg viewBox="0 0 104 104" width="104" height="104"><circle class="bg-c" cx="52" cy="52" r=${r}></circle><circle class="fg-c" cx="52" cy="52" r=${r} stroke-dasharray=${circ} stroke-dashoffset=${circ * (1 - frac)}></circle></svg>
        <div>
          <div class="big">${leave ? (leave.getTime() > this._now ? fmtCountdown(leave, new Date(this._now)) : t(lang, "now")) : fmtTime(e.start, tz)}</div>
          <div class="small">${leave ? (leave.getTime() > this._now ? t(lang, "until_leave") : t(lang, "leave")) : t(lang, "table_time")}</div>
        </div>
      </div>
      <div class="info">
        <h2>${brandIcon(mealIcon(localHour(e.start, tz)), 30, "bi head")}${e.name}</h2>
        <div class="when">${e.summary}, ${new Intl.DateTimeFormat(intlLocale(lang), { weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(new Date(e.start))}${leave ? `, ${t(lang, "leave_by", { t: fmtTime(e.leave_by, tz) })}` : ""}</div>
        <div class="pill" style="--c:${pill.c}">${pill.text}</div>
        ${e.route ? html`<dop-traffic-bar .route=${e.route} .lang=${lang} .mode=${this.travelMode}></dop-traffic-bar>` : nothing}
        <div class="actions">
          ${e.nav ? html`<a class="btn primary" href=${e.nav} target="_blank" rel="noopener noreferrer">${ICON.nav} ${t(lang, "navigate")}</a>` : nothing}
          ${reserve && reserve.reserve
            ? html`<a class="btn" href=${reserve.reserve} target="_blank" rel="noopener noreferrer">${reserve.reserve_kind === "call" ? ICON.phone : ICON.calendar}
                ${t(lang, reserve.reserve_kind === "call" ? "call" : reserve.reserve_kind === "maps" ? "maps" : "reserve")}</a>`
            : nothing}
        </div>
      </div>
      ${e.alternatives.length
        ? html`<div class="alts"><span>${t(lang, "open_instead")}</span>${e.alternatives.map((a) => html`<button class="alt" @click=${() => this._focus(a.place_id)}>${a.name}</button>`)}</div>`
        : nothing}
    </section>`;
  }
}
customElements.get("dop-event-banner") || customElements.define("dop-event-banner", DopEventBanner);
