import { LitElement, css, html } from "lit";
import { t, weekdayShort, type Lang } from "../i18n";
import type { DayBand } from "../types";

function minutes(t: string | null): number | null {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** Seven slim bars: each bar's lit span is that day's opening window. */
export class DopWeekBand extends LitElement {
  static properties = { days: { attribute: false }, lang: { attribute: false } };
  days: DayBand[] = [];
  lang: Lang = "en";

  static styles = css`
    :host {
      display: block;
    }
    .band {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 4px;
    }
    .day {
      display: grid;
      gap: 3px;
      justify-items: center;
      font-size: 0.66rem;
      color: var(--dop-muted);
    }
    .bar {
      position: relative;
      width: 100%;
      height: 5px;
      border-radius: 3px;
      background: color-mix(in srgb, var(--dop-muted) 18%, transparent);
      overflow: hidden;
    }
    .fill {
      position: absolute;
      top: 0;
      bottom: 0;
      border-radius: 3px;
      background: color-mix(in srgb, var(--dop-gold) 70%, transparent);
    }
    .today {
      color: var(--dop-text);
      font-weight: 600;
    }
    .today .fill {
      background: var(--dop-gold);
      box-shadow: 0 0 6px var(--dop-gold);
    }
    .closed .bar {
      background: repeating-linear-gradient(135deg, transparent 0 3px, color-mix(in srgb, var(--dop-muted) 25%, transparent) 3px 5px);
    }
    .star {
      color: var(--dop-amber);
    }
  `;

  render() {
    return html`<div class="band">
      ${this.days.map((d) => {
        const o = minutes(d.open);
        let c = minutes(d.close);
        if (o !== null && c !== null && c <= o) c = 24 * 60;
        const left = o !== null ? (o / 1440) * 100 : 0;
        const width = o !== null && c !== null ? ((c - o) / 1440) * 100 : 0;
        const closed = d.known && o === null;
        const name = weekdayShort(d.date, this.lang) || d.weekday;
        // Thai short names are whole words, its narrow form is the usual abbreviation.
        const short = this.lang === "th" ? weekdayShort(d.date, "th", "narrow") || name : this.lang === "zh" ? name : name.slice(0, 2);
        const title = closed ? `${name}: ${t(this.lang, "day_closed")}` : d.known ? `${name}: ${d.open} – ${d.close}` : `${name}: ${t(this.lang, "day_hours_unknown")}`;
        return html`<div class="day ${d.today ? "today" : ""} ${d.special ? "special" : ""} ${closed ? "closed" : ""}" title=${title}>
          <div class="bar">${width ? html`<span class="fill" style="left:${left}%;width:${width}%"></span>` : ""}</div>
          <span>${short}${d.special ? html`<span class="star" aria-label=${t(this.lang, "special_hours")}>*</span>` : ""}</span>
        </div>`;
      })}
    </div>`;
  }
}
customElements.get("dop-week-band") || customElements.define("dop-week-band", DopWeekBand);
