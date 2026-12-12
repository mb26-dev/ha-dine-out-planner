import { LitElement, css, html, nothing } from "lit";
import { subscribeState } from "./api";
import "./editor";
import type { CardConfig, HomeAssistantLike, PlannerState } from "./types";

export const CARD_VERSION = "0.1.0";

export class DineOutPlannerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _state: { state: true },
  };

  hass?: HomeAssistantLike;
  _config: CardConfig = { type: "custom:dine-out-planner-card" };
  _state?: PlannerState;
  private _unsub?: Promise<() => void>;

  static getConfigElement() {
    return document.createElement("dine-out-planner-card-editor");
  }

  static getStubConfig(): Partial<CardConfig> {
    return { layout: "full", show_search: true, show_budget: true, default_tab: "nearby" };
  }

  setConfig(config: CardConfig) {
    this._config = { layout: "full", show_search: true, show_budget: true, default_tab: "nearby", ...config };
  }

  getCardSize() {
    return this._config.layout === "compact" ? 4 : 8;
  }

  connectedCallback() {
    super.connectedCallback();
    this._subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsub?.then((u) => u()).catch(() => undefined);
    this._unsub = undefined;
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has("hass")) this._subscribe();
  }

  private _subscribe() {
    if (this._unsub || !this.hass || !this.isConnected) return;
    this._unsub = subscribeState(this.hass, (s) => {
      this._state = s;
    });
    this._unsub.catch(() => {
      this._unsub = undefined;
    });
  }

  static styles = css`
    :host {
      display: block;
    }
  `;

  render() {
    if (!this._state) return html`<ha-card><div class="loading">Loading…</div></ha-card>`;
    return html`<ha-card>
      ${this._config.title ? html`<h1>${this._config.title}</h1>` : nothing}
      ${this._state.favourites.map((f) => html`<div class="fav">${f.name}: ${f.hours?.status ?? "unknown"}</div>`)}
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
