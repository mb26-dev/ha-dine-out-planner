import { LitElement, css, html, nothing } from "lit";
import { safeImage } from "./format";
import { addFavourite, photo as fetchPhoto, refreshRoutes, removeFavourite, search, subscribeState } from "./api";
import "./components/event-banner";
import "./components/fav-tile";
import "./components/search-bar";
import "./editor";
import { cleanState } from "./sanitize";
import { brandIcon } from "./brand";
import { resolveLang, t, type Lang } from "./i18n";
import { theme } from "./styles/theme";
import type { CardConfig, FavouriteState, HomeAssistantLike, PlannerState, SearchResult } from "./types";

export const CARD_VERSION = "0.4.1";
const MAX_PHOTOS = 12;

function prefersReducedMotion(): boolean {
  try {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function sortTiles(list: FavouriteState[]): FavouriteState[] {
  return [...list].sort((a, b) => {
    const ao = a.hours?.is_open ? 0 : 1;
    const bo = b.hours?.is_open ? 0 : 1;
    if (ao !== bo) return ao - bo;
    return (a.distance_km ?? 1e9) - (b.distance_km ?? 1e9) || a.order - b.order;
  });
}

export class DineOutPlannerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _state: { state: true },
    _tab: { state: true },
    _expanded: { state: true },
    _results: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _photos: { state: true },
  };

  hass?: HomeAssistantLike;
  _config: CardConfig = { type: "custom:dine-out-planner-card" };
  _state?: PlannerState;
  _tab: "nearby" | "all" = "nearby";
  _expanded: string | null = null;
  _results: SearchResult[] | null = null;
  _busy = false;
  _error: string | null = null;
  _photos: Record<string, string | null> = {};
  private _unsub?: Promise<() => void>;
  private _requested = new Set<string>();
  private _reduced = prefersReducedMotion();

  private get _lang(): Lang {
    return resolveLang(this._config, this.hass);
  }

  static getConfigElement() {
    return document.createElement("dine-out-planner-card-editor");
  }

  static getStubConfig(): Partial<CardConfig> {
    return { layout: "full", show_search: true, show_budget: true, default_tab: "nearby" };
  }

  setConfig(config: CardConfig) {
    this._config = { layout: "full", show_search: true, show_budget: true, default_tab: "nearby", ...config };
    this._tab = this._config.default_tab ?? "nearby";
    this.setAttribute("frame", this._config.frame === "gold" ? "gold" : "default");
  }

  getCardSize() {
    return this._config.layout === "compact" ? 4 : 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    super.connectedCallback();
    this._reduced = prefersReducedMotion();
    this._subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsub?.then((u) => u()).catch(() => undefined);
    this._unsub = undefined;
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has("hass")) {
      this._subscribe();
      const dinner = this.hass?.states?.["sun.sun"]?.state === "below_horizon";
      this.classList.toggle("dinner", dinner);
    }
  }

  private _subscribe() {
    if (this._unsub || !this.hass || !this.isConnected) return;
    const first = !this._state;
    this._unsub = subscribeState(this.hass, (s) => {
      this._state = cleanState(s);
      this._loadPhotos();
    });
    this._unsub
      .then(() => {
        if (first && this.hass) refreshRoutes(this.hass).catch(() => undefined);
      })
      .catch(() => {
        this._unsub = undefined;
      });
  }

  private _loadPhotos() {
    if (!this.hass || !this._state) return;
    for (const f of this._state.favourites) {
      if (f.photo) this._photos = { ...this._photos, [f.place_id]: f.photo };
    }
    const wanted = this._visible()
      .filter((f) => f.has_photo && !f.photo && !this._requested.has(f.place_id))
      .slice(0, MAX_PHOTOS - this._requested.size);
    for (const f of wanted) {
      this._requested.add(f.place_id);
      fetchPhoto(this.hass, f.place_id)
        .then((r) => (this._photos = { ...this._photos, [f.place_id]: safeImage(r.url) || null }))
        .catch(() => undefined);
    }
  }

  private _visible(): FavouriteState[] {
    const s = this._state;
    if (!s) return [];
    const nearby = new Set(s.nearby);
    const list = this._tab === "all" ? s.favourites : s.favourites.filter((f) => nearby.has(f.place_id) || !f.known);
    const sorted = sortTiles(list);
    if (this._config.layout === "compact") return sorted.filter((f) => f.hours?.is_open !== false);
    return sorted;
  }

  private async _search(ev: CustomEvent<{ query: string; openNow: boolean; radius: number }>) {
    if (!this.hass) return;
    this._busy = true;
    this._error = null;
    try {
      const res = await search(this.hass, ev.detail.query, ev.detail.openNow, ev.detail.radius);
      this._results = res.results;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      this._error = t(this._lang, code === "budget" ? "err_budget" : "err_google");
      this._results = null;
    } finally {
      this._busy = false;
    }
  }

  private async _add(ev: CustomEvent<SearchResult>) {
    if (!this.hass) return;
    const r = ev.detail;
    this._results = this._results?.map((x) => (x.place_id === r.place_id ? { ...x, is_favourite: true } : x)) ?? null;
    try {
      await addFavourite(this.hass, r.place_id, r.name, r.cuisine);
    } catch {
      this._results = this._results?.map((x) => (x.place_id === r.place_id ? { ...x, is_favourite: false } : x)) ?? null;
      this._error = t(this._lang, "err_add", { name: r.name });
    }
  }

  private async _remove(ev: CustomEvent<string>) {
    if (!this.hass) return;
    const f = this._state?.favourites.find((x) => x.place_id === ev.detail);
    if (f && !window.confirm(t(this._lang, "confirm_remove", { name: f.name }))) return;
    await removeFavourite(this.hass, ev.detail);
    this._expanded = null;
  }

  private _toggle(ev: CustomEvent<string>) {
    this._expanded = this._expanded === ev.detail ? null : ev.detail;
  }

  private _focus(ev: CustomEvent<string>) {
    this._tab = "all";
    this._expanded = ev.detail;
    this.updateComplete.then(() => {
      this.shadowRoot?.querySelector(`[data-pid="${CSS.escape(ev.detail)}"]`)?.scrollIntoView({ behavior: this._reduced ? "auto" : "smooth", block: "center" });
    });
  }

  private _originText(): string {
    const o = this._state?.origin;
    if (!o) return "";
    const lang = this._lang;
    const zone = this.hass?.states?.["zone.home"]?.attributes?.friendly_name as string | undefined;
    const home = !zone || zone === "Home" ? t(lang, "home") : zone;
    if (o.source === "home") return t(lang, "origin_home", { home });
    if (o.source === "gps") return t(lang, "origin_gps", { min: Math.max(0, Math.round(o.age_min ?? 0)) });
    return t(lang, "origin_none");
  }

  static styles = [
    theme,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }
      ha-card {
        display: block;
        padding: 16px;
        background: var(--ha-card-background, var(--card-background-color));
        overflow: hidden;
      }
      /* Gold frame: the glowing dark card used across the rest of a gold-themed dashboard. */
      :host([frame="gold"]) ha-card {
        background: #1a1a1a;
        border: none;
        border-radius: 12px;
        box-shadow: 0 0 15px 3px rgba(255, 215, 0, 0.8);
        margin: 8px 0;
      }
      header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }
      h1 {
        margin: 0;
        font-family: var(--dop-serif);
        font-weight: 600;
        font-size: 1.45rem;
      }
      .origin {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--dop-muted);
        font-size: 0.8rem;
      }
      .origin svg {
        width: 14px;
        height: 14px;
        color: var(--dop-gold);
      }
      .stack {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 14px;
      }
      .tabs {
        display: flex;
        gap: 18px;
        border-bottom: 1px solid color-mix(in srgb, var(--dop-muted) 18%, transparent);
      }
      .tab {
        border: 0;
        background: none;
        padding: 8px 0;
        cursor: pointer;
        color: var(--dop-muted);
        font-size: 0.9rem;
        border-bottom: 2px solid transparent;
        margin-bottom: -1px;
      }
      .tab[aria-selected="true"] {
        color: var(--dop-text);
        border-color: var(--dop-gold);
      }
      .grid {
        display: grid;
        gap: 12px;
        grid-template-columns: minmax(0, 1fr);
        align-items: stretch;
      }
      /* Tiles in a row share one height; the open tile gets the whole row so it never stretches its neighbour. */
      .grid > .wide {
        grid-column: 1 / -1;
      }
      @container (min-width: 620px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @container (min-width: 980px) {
        .grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
      .anim {
        animation: rise 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        animation-delay: calc(var(--i, 0) * 70ms);
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(10px) scale(0.985);
        }
      }
      .skeleton {
        height: 96px;
        border-radius: var(--dop-radius-lg);
        background: linear-gradient(100deg, var(--dop-glass) 30%, var(--dop-gold-soft) 50%, var(--dop-glass) 70%) 0 0 / 300% 100%;
        animation: shimmer 1.6s linear infinite;
      }
      @keyframes shimmer {
        to {
          background-position: -150% 0;
        }
      }
      .empty {
        padding: 22px;
        border-radius: var(--dop-radius-lg);
        border: 1px dashed var(--dop-glass-edge);
        color: var(--dop-muted);
        font-size: 0.9rem;
        line-height: 1.5;
      }
      .empty .hero {
        float: left;
        margin: 0 16px 4px 0;
      }
      .empty strong {
        color: var(--dop-text);
        font-family: var(--dop-serif);
        font-size: 1.05rem;
        display: block;
        margin-bottom: 4px;
      }
      footer {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        align-items: center;
        margin-top: 14px;
        font-size: 0.74rem;
        color: var(--dop-muted);
      }
      .meter {
        width: 64px;
        height: 4px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--dop-muted) 20%, transparent);
        overflow: hidden;
      }
      .meter span {
        display: block;
        height: 100%;
        background: var(--dop-gold);
      }
      .meter.warn span {
        background: var(--dop-amber);
      }
      @media (prefers-reduced-motion: reduce) {
        .anim,
        .skeleton {
          animation: none;
        }
      }
    `,
  ];

  private _tiles(list: FavouriteState[]) {
    const s = this._state!;
    const tz = this.hass?.config?.time_zone;
    const lang = this._lang;
    return html`<div class="grid">
      ${list.map(
        (f, i) => html`<dop-fav-tile
          data-pid=${f.place_id}
          class=${[this._reduced ? "" : "anim", this._expanded === f.place_id ? "wide" : ""].filter(Boolean).join(" ")}
          style="--i:${i}"
          .fav=${f}
          .expanded=${this._expanded === f.place_id}
          .navApp=${s.nav_app}
          .photo=${this._photos[f.place_id] ?? f.photo}
          .timeZone=${tz}
          .lang=${lang}
          .travelMode=${s.travel_mode ?? "drive"}
        ></dop-fav-tile>`,
      )}
    </div>`;
  }

  render() {
    const s = this._state;
    const compact = this._config.layout === "compact";
    if (!s) {
      return html`<ha-card><div class="stack"><div class="skeleton"></div><div class="skeleton"></div></div></ha-card>`;
    }
    const tiles = this._visible();
    const nextFav = s.next_event ? s.favourites.find((f) => f.place_id === s.next_event!.place_id) ?? null : null;
    const pct = s.budget.max_pct;
    const lang = this._lang;
    return html`<ha-card lang=${lang}
      @toggle=${this._toggle}
      @remove-favourite=${this._remove}
      @focus-place=${this._focus}
      @search=${this._search}
      @clear-search=${() => ((this._results = null), (this._error = null))}
      @add-favourite=${this._add}
    >
      <header>
        ${this._config.title ? html`<h1>${this._config.title}</h1>` : nothing}
        <span class="origin">${this._originText()}</span>
      </header>
      <div class="stack">
        ${s.next_event
          ? html`<dop-event-banner .event=${s.next_event} .fav=${nextFav} .photo=${nextFav ? this._photos[nextFav.place_id] ?? null : null} .timeZone=${this.hass?.config?.time_zone} .lang=${lang} .travelMode=${s.travel_mode ?? "drive"}></dop-event-banner>`
          : nothing}
        ${!compact && this._config.show_search
          ? html`<dop-search-bar .cuisines=${s.cuisines} .results=${this._results} .busy=${this._busy} .error=${this._error} .lang=${lang}></dop-search-bar>`
          : nothing}
        ${!compact
          ? html`<div class="tabs" role="tablist">
              <button class="tab" role="tab" aria-selected=${this._tab === "nearby" ? "true" : "false"} @click=${() => (this._tab = "nearby")}>
                ${t(lang, "tab_nearby", { km: s.radius_km })}
              </button>
              <button class="tab" role="tab" aria-selected=${this._tab === "all" ? "true" : "false"} @click=${() => (this._tab = "all")}>
                ${t(lang, "tab_all", { n: s.favourites.length })}
              </button>
            </div>`
          : nothing}
        ${tiles.length
          ? this._tiles(tiles)
          : html`<div class="empty">
              ${brandIcon("dine-out", 64, "bi hero")}
              ${s.favourites.length && compact
                ? html`<strong>${t(lang, "empty_open_title")}</strong>${t(lang, "empty_open_body")}`
                : s.favourites.length
                ? html`<strong>${t(lang, "empty_near_title")}</strong>${t(lang, "empty_near_body")}`
                : html`<strong>${t(lang, "empty_start_title")}</strong>${t(lang, "empty_start_body")}`}
            </div>`}
      </div>
      ${this._config.show_budget && !compact
        ? html`<footer title=${t(lang, "budget_hint")}>
            ${t(lang, "budget", { pct })}
            <span class="meter ${pct >= 80 ? "warn" : ""}"><span style="width:${Math.min(100, pct)}%"></span></span>
          </footer>`
        : nothing}
    </ha-card>`;
  }
}

if (!customElements.get("dine-out-planner-card")) {
  customElements.define("dine-out-planner-card", DineOutPlannerCard);
}

const w = window as unknown as { customCards?: unknown[] };
w.customCards = w.customCards || [];
if (!(w.customCards as { type: string }[]).some((c) => c.type === "dine-out-planner-card")) {
  w.customCards.push({
    type: "dine-out-planner-card",
    name: "Dine Out Planner",
    description: "Favourite restaurants with live opening hours, traffic and calendar checks.",
    preview: true,
  });
}
