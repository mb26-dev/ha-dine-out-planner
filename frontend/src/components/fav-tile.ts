import { LitElement, css, html, nothing } from "lit";
import { fmtDistance, fmtTime, safeImage } from "../format";
import { cleanFav } from "../sanitize";
import { brandIcon } from "../brand";
import { cuisineLabel, fmtMinutes, t, weekdayShort, type Lang } from "../i18n";
import { ICON } from "../icons";
import { theme } from "../styles/theme";
import type { FavouriteState } from "../types";
import "./open-ring";
import "./traffic-bar";
import "./week-band";

export function statusLine(f: FavouriteState, tz?: string, lang: Lang = "en"): string {
  const h = f.hours;
  if (!h) return t(lang, "hours_not_loaded");
  switch (h.status) {
    case "open":
      return h.closes_at ? t(lang, "open_until", { t: fmtTime(h.closes_at, tz) }) : t(lang, "open_24");
    case "special_hours_today":
      return h.closes_at ? t(lang, "special_until", { t: fmtTime(h.closes_at, tz) }) : t(lang, "special_today");
    case "closing_soon":
      return t(lang, "closes_at", { t: fmtTime(h.closes_at, tz) });
    case "opens_soon":
      return t(lang, "opens_at", { t: fmtTime(h.opens_at, tz) });
    case "closed":
      return h.opens_at ? t(lang, "closed_opens", { t: fmtTime(h.opens_at, tz) }) : t(lang, "closed");
    case "temporarily_closed":
      return t(lang, "temp_closed");
    case "permanently_closed":
      return t(lang, "perm_closed");
    default:
      return t(lang, "hours_not_listed");
  }
}

const OPEN_STATES = ["open", "special_hours_today", "closing_soon"];
const SHUT_STATES = ["closed", "opens_soon", "temporarily_closed", "permanently_closed"];

const RESERVE_KEY = { own: "reserve", website: "reserve", call: "call", maps: "maps" } as const;

export class DopFavTile extends LitElement {
  static properties = {
    fav: { attribute: false },
    expanded: { type: Boolean, reflect: true },
    navApp: { attribute: false },
    photo: { attribute: false },
    timeZone: { attribute: false },
    lang: { attribute: false },
    travelMode: { attribute: false },
  };
  fav!: FavouriteState;
  expanded = false;
  navApp: "google" | "waze" | "both" = "google";
  photo: string | null = null;
  timeZone?: string;
  lang: Lang = "en";
  travelMode = "drive";

  static styles = [
    theme,
    css`
      :host {
        display: block;
      }
      article {
        display: flex;
        flex-direction: column;
        height: 100%;
        box-sizing: border-box;
        position: relative;
        overflow: hidden;
        border-radius: var(--dop-radius-lg);
        border: 1px solid var(--dop-glass-edge);
        background: var(--dop-glass);
        backdrop-filter: blur(14px) saturate(1.2);
        isolation: isolate;
      }
      .photo {
        position: absolute;
        inset: 0;
        z-index: -1;
        background-size: cover;
        background-position: center;
        opacity: 0.38;
        filter: saturate(1.1);
        mask-image: linear-gradient(100deg, transparent 15%, #000 85%);
      }
      .closedish .photo {
        opacity: 0.16;
        filter: grayscale(0.8);
      }
      .head {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 14px;
        align-items: start;
        padding: 14px 16px 10px;
        cursor: pointer;
        background: none;
        border: 0;
        width: 100%;
        text-align: left;
      }
      h3 {
        margin: 0;
        font-family: var(--dop-serif);
        font-weight: 600;
        font-size: 1.18rem;
        line-height: 1.2;
        letter-spacing: 0.005em;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .sub {
        margin-top: 3px;
        font-size: 0.82rem;
        color: var(--dop-muted);
      }
      .status {
        margin-top: 5px;
        font-size: 0.86rem;
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .st-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      /* Light chip behind the status illustration: the dark "closed" sign disappears on a dark card otherwise. */
      .ico {
        flex: 0 0 20px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: rgba(255, 255, 255, 0.16);
      }
      .ico img {
        width: 16px;
        height: 16px;
      }
      .s-open,
      .s-special_hours_today {
        color: var(--dop-green);
      }
      .s-closing_soon,
      .s-opens_soon {
        color: var(--dop-amber);
      }
      .s-closed,
      .s-temporarily_closed,
      .s-permanently_closed {
        color: var(--dop-red);
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 14px;
        margin-top: 6px;
        font-size: 0.82rem;
      }
      .rating {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        color: var(--dop-gold);
      }
      .rating svg,
      .drive svg {
        width: 14px;
        height: 14px;
      }
      .drive {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--c);
        box-shadow: 0 0 6px var(--c);
      }
      .delay {
        padding: 1px 6px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 600;
        background: color-mix(in srgb, var(--c) 22%, transparent);
        color: var(--c);
      }
      dop-week-band {
        padding: 0 16px 14px;
        margin-top: auto;
      }
      .more {
        display: grid;
        gap: 12px;
        padding: 0 16px 16px;
        animation: open 260ms ease-out;
      }
      @keyframes open {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
      }
      .note {
        font-family: var(--dop-serif);
        font-style: italic;
        color: var(--dop-muted);
        font-size: 0.92rem;
      }
      .hours {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 2px 14px;
        font-size: 0.84rem;
      }
      .hours .t {
        color: var(--dop-text);
        font-weight: 600;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .actions svg {
        width: 16px;
        height: 16px;
      }
      .unfav {
        margin-left: auto;
        color: var(--dop-gold);
        border-color: transparent;
        background: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .more {
          animation: none;
        }
      }
    `,
  ];

  private _toggle() {
    this.dispatchEvent(new CustomEvent("toggle", { detail: this.fav.place_id, bubbles: true, composed: true }));
  }

  private _remove() {
    this.dispatchEvent(new CustomEvent("remove-favourite", { detail: this.fav.place_id, bubbles: true, composed: true }));
  }

  private _nav() {
    const l = cleanFav(this.fav).links;
    if (!l.nav_google) return nothing;
    const google = html`<a class="btn primary nav" href=${l.nav_google} target="_blank" rel="noopener noreferrer">${ICON.nav} ${t(this.lang, "navigate")}</a>`;
    const waze = l.nav_waze ? html`<a class="btn waze" href=${l.nav_waze} target="_blank" rel="noopener noreferrer">${ICON.nav} Waze</a>` : nothing;
    if (this.navApp === "waze" && l.nav_waze) return html`<a class="btn primary nav" href=${l.nav_waze} target="_blank" rel="noopener noreferrer">${ICON.nav} ${t(this.lang, "navigate")}</a>`;
    if (this.navApp === "both") return html`${google}${waze}`;
    return google;
  }

  render() {
    const f = cleanFav(this.fav);
    const photo = safeImage(this.photo) || f.photo;
    const status = f.hours?.status ?? "unknown";
    const route = f.route;
    const c = route ? `var(--dop-${route.traffic_level === "yellow" ? "amber" : route.traffic_level})` : "var(--dop-muted)";
    const closedish = ["closed", "temporarily_closed", "permanently_closed"].includes(status);
    const l = f.links;
    const lang = this.lang;
    const status_text = statusLine(f, this.timeZone, lang);
    const statusName = OPEN_STATES.includes(status) ? "open-now" : SHUT_STATES.includes(status) ? "closed-later" : null;
    const statusIcon = statusName ? html`<span class="ico">${brandIcon(statusName, 16)}</span>` : nothing;
    const tripIcon = this.travelMode === "walk" ? brandIcon("walking-distance", 18) : brandIcon("drive-parking", 18);
    const reserveIcon = l.reserve_kind === "call" ? ICON.phone : l.reserve_kind === "maps" ? brandIcon("restaurant-pin", 18) : brandIcon("reservation-booked", 18);
    return html`<article class=${closedish ? "closedish" : ""} style="--c:${c}">
      ${photo ? html`<div class="photo" style="background-image:url('${photo}')"></div>` : nothing}
      <button class="head" @click=${this._toggle} aria-expanded=${this.expanded ? "true" : "false"}>
        <dop-open-ring .hours=${f.hours} .icon=${f.cuisine} .label=${status_text}></dop-open-ring>
        <div class="text">
          <h3>${f.name}</h3>
          <div class="sub">${[f.cuisine === "restaurant" ? "" : cuisineLabel(f.cuisine, lang, f.cuisine.charAt(0).toUpperCase() + f.cuisine.slice(1).replace(/_/g, " ")), fmtDistance(f.distance_km)].filter(Boolean).join(", ")}</div>
          <div class="status s-${status}">${statusIcon}<span class="st-text">${status_text}</span></div>
          <div class="meta">
            ${f.rating !== null ? html`<span class="rating">${ICON.star}${f.rating.toFixed(1)}</span>` : nothing}
            ${route
              ? html`<span class="drive">${tripIcon}<span class="dot"></span>${fmtMinutes(route.duration_s, lang)}
                  ${route.delay_s >= 60 ? html`<span class="delay">+${Math.round(route.delay_s / 60)}</span>` : nothing}</span>`
              : nothing}
          </div>
        </div>
      </button>
      <dop-week-band .days=${f.week} .lang=${lang}></dop-week-band>
      ${this.expanded
        ? html`<div class="more">
            ${f.note ? html`<div class="note">${f.note}</div>` : nothing}
            ${route ? html`<dop-traffic-bar .route=${route} .lang=${lang} .mode=${this.travelMode}></dop-traffic-bar>` : nothing}
            ${f.week.length
              ? html`<div class="hours">
                  ${f.week.map(
                    (d) => html`<span class=${d.today ? "t" : ""}>${weekdayShort(d.date, lang) || d.weekday}${d.special ? " *" : ""}</span><span class=${d.today ? "t" : ""}
                        >${!d.known ? t(lang, "day_unknown") : d.open ? `${d.open} – ${d.close}` : t(lang, "day_closed")}</span
                      >`,
                  )}
                </div>`
              : nothing}
            ${f.address ? html`<div class="sub">${f.address}</div>` : nothing}
            <div class="actions">
              ${this._nav()}
              ${l.reserve ? html`<a class="btn reserve" href=${l.reserve} target="_blank" rel="noopener noreferrer">${reserveIcon} ${t(lang, RESERVE_KEY[l.reserve_kind])}</a>` : nothing}
              ${l.call && l.reserve_kind !== "call" ? html`<a class="btn" href=${l.call}>${ICON.phone} ${t(lang, "call")}</a>` : nothing}
              ${l.reserve_kind !== "maps" && l.maps ? html`<a class="btn" href=${l.maps} target="_blank" rel="noopener noreferrer">${brandIcon("restaurant-pin", 18)} ${t(lang, "maps")}</a>` : nothing}
              <button class="btn unfav" @click=${this._remove} aria-label=${t(lang, "remove_fav")} title=${t(lang, "remove_fav")}>${ICON.heart(true)}</button>
            </div>
          </div>`
        : nothing}
    </article>`;
  }
}
customElements.get("dop-fav-tile") || customElements.define("dop-fav-tile", DopFavTile);
