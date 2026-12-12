import { LitElement, css, html, nothing } from "lit";
import { fmtDistance } from "../format";
import { cleanResult } from "../sanitize";
import { ICON, cuisineIcon } from "../icons";
import { theme } from "../styles/theme";
import type { Cuisine, SearchResult } from "../types";

const CHIP_TAGS = ["italian", "thai", "japanese", "seafood", "steak", "mexican", "indian", "cafe", "bar"];

export class DopSearchBar extends LitElement {
  static properties = {
    cuisines: { attribute: false },
    results: { attribute: false },
    busy: { type: Boolean },
    error: { attribute: false },
    _query: { state: true },
    _openNow: { state: true },
    _radius: { state: true },
  };
  cuisines: Cuisine[] = [];
  results: SearchResult[] | null = null;
  busy = false;
  error: string | null = null;
  _query = "";
  _openNow = false;
  _radius = 5;

  static styles = [
    theme,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .box {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px 10px 14px;
        border-radius: 999px;
        border: 1px solid var(--dop-glass-edge);
        background: var(--dop-glass);
        backdrop-filter: blur(12px);
      }
      .box svg {
        width: 18px;
        height: 18px;
        color: var(--dop-muted);
        flex: none;
      }
      input {
        flex: 1;
        min-width: 0;
        border: 0;
        background: none;
        color: var(--dop-text);
        font: inherit;
        font-size: 0.95rem;
        outline: none;
      }
      .chips {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 10px 2px 2px;
        scrollbar-width: none;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid var(--dop-glass-edge);
        background: none;
        cursor: pointer;
        white-space: nowrap;
        font-size: 0.82rem;
      }
      .sep {
        flex: none;
        width: 1px;
        margin: 4px 2px;
        background: var(--dop-glass-edge);
      }
      .chip svg {
        width: 16px;
        height: 16px;
        color: var(--dop-gold);
      }
      .chip[aria-pressed="true"] {
        background: var(--dop-gold-soft);
        border-color: var(--dop-gold);
      }
      .results {
        margin-top: 10px;
        border-radius: var(--dop-radius-md);
        border: 1px solid var(--dop-glass-edge);
        background: var(--dop-glass);
        overflow: hidden;
      }
      .res {
        display: grid;
        grid-template-columns: 22px 1fr auto auto;
        gap: 10px;
        align-items: center;
        padding: 10px 12px;
        border-top: 1px solid color-mix(in srgb, var(--dop-muted) 14%, transparent);
      }
      .res:first-child {
        border-top: 0;
      }
      .res .ic {
        width: 22px;
        height: 22px;
        color: var(--dop-gold);
      }
      .name {
        font-family: var(--dop-serif);
        font-weight: 600;
      }
      .meta {
        font-size: 0.78rem;
        color: var(--dop-muted);
      }
      .open {
        color: var(--dop-green);
      }
      .shut {
        color: var(--dop-red);
      }
      .heart {
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        border: 0;
        background: none;
        color: var(--dop-gold);
        cursor: pointer;
      }
      .heart svg {
        width: 22px;
        height: 22px;
      }
      .msg {
        padding: 12px;
        font-size: 0.86rem;
        color: var(--dop-muted);
      }
      .close[hidden] {
        display: none;
      }
      .close {
        border: 0;
        background: none;
        color: var(--dop-muted);
        cursor: pointer;
        padding: 4px;
        display: grid;
      }
    `,
  ];

  private _cycleRadius = () => {
    const steps = [2, 5, 10, 30];
    this._radius = steps[(steps.indexOf(this._radius) + 1) % steps.length];
  };

  private _onInput = (e: Event) => {
    this._query = (e.target as HTMLInputElement).value;
  };

  private _emit(query = this._query) {
    const q = query.trim();
    if (!q) return;
    this.dispatchEvent(new CustomEvent("search", { detail: { query: q, openNow: this._openNow, radius: this._radius }, bubbles: true, composed: true }));
  }

  private _key = (ev: KeyboardEvent) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      this._emit();
    }
  };

  private _chip(c: Cuisine) {
    this._query = c.label;
    this._emit(c.label);
  }

  private _clear() {
    this._query = "";
    this.dispatchEvent(new CustomEvent("clear-search", { bubbles: true, composed: true }));
  }

  private _add(r: SearchResult) {
    this.dispatchEvent(new CustomEvent("add-favourite", { detail: r, bubbles: true, composed: true }));
  }

  render() {
    const chips = CHIP_TAGS.map((t) => this.cuisines.find((c) => c.tag === t)).filter(Boolean) as Cuisine[];
    return html`<div class="box" role="search">
        ${ICON.search}
        <input .value=${this._query} @input=${this._onInput} @keydown=${this._key} placeholder="Find a restaurant or a cuisine" aria-label="Find a restaurant or a cuisine" enterkeyhint="search" />
        <button type="button" class="close" ?hidden=${!(this.results || this._query)} @click=${this._clear} aria-label="Clear search">${ICON.close}</button>
      </div>
      <div class="chips">
          <button type="button" class="chip radius" aria-label=${`Search radius ${this._radius} km, tap to change`} @click=${this._cycleRadius}>${this._radius} km</button>
          <button type="button" class="chip" aria-pressed=${this._openNow ? "true" : "false"} @click=${() => (this._openNow = !this._openNow)}>Open now</button>
          <span class="sep" aria-hidden="true"></span>
        ${chips.map(
          (c) => html`<button class="chip" aria-pressed=${this._query === c.label ? "true" : "false"} @click=${() => this._chip(c)}>
            ${cuisineIcon(c.icon)}${c.label}
          </button>`,
        )}
      </div>
      ${this.busy
        ? html`<div class="results"><div class="msg">Searching nearby…</div></div>`
        : this.error
          ? html`<div class="results"><div class="msg">${this.error}</div></div>`
          : this.results
            ? html`<div class="results">
                ${this.results.length
                  ? this.results.map(cleanResult).map(
                      (r) => html`<div class="res">
                        <span class="ic">${cuisineIcon(r.cuisine)}</span>
                        <div>
                          <div class="name">${r.name}</div>
                          <div class="meta">
                            ${r.open_now === true ? html`<span class="open">Open now</span>` : r.open_now === false ? html`<span class="shut">Closed now</span>` : "Hours unknown"},
                            ${fmtDistance(r.distance_km)}${r.address ? `, ${r.address}` : ""}
                          </div>
                        </div>
                        <span class="meta">${r.rating !== null ? `★ ${r.rating.toFixed(1)}` : ""}</span>
                        <button class="heart" @click=${() => this._add(r)} ?disabled=${r.is_favourite} aria-label=${r.is_favourite ? "Already a favourite" : `Add ${r.name} to favourites`}>
                          ${ICON.heart(r.is_favourite)}
                        </button>
                      </div>`,
                    )
                  : html`<div class="msg">Nothing found in this radius. Try a larger radius or another word.</div>`}
              </div>`
            : nothing}`;
  }
}
customElements.get("dop-search-bar") || customElements.define("dop-search-bar", DopSearchBar);
