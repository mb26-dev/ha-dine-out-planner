import { LitElement, html } from "lit";
import type { CardConfig } from "./types";

const SCHEMA = [
  { name: "title", selector: { text: {} } },
  {
    name: "layout",
    selector: { select: { mode: "dropdown", options: [{ value: "full", label: "Full" }, { value: "compact", label: "Compact (wall panel)" }] } },
  },
  {
    name: "default_tab",
    selector: { select: { mode: "dropdown", options: [{ value: "nearby", label: "Nearby" }, { value: "all", label: "All favourites" }] } },
  },
  { name: "show_search", selector: { boolean: {} } },
  { name: "show_budget", selector: { boolean: {} } },
];

export class DineOutPlannerCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  hass: unknown;
  _config: CardConfig = { type: "custom:dine-out-planner-card" };

  setConfig(config: CardConfig) {
    this._config = config;
  }

  private _changed(ev: CustomEvent) {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: ev.detail.value }, bubbles: true, composed: true }));
  }

  render() {
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ layout: "full", default_tab: "nearby", show_search: true, show_budget: true, ...this._config }}
      .schema=${SCHEMA}
      .computeLabel=${(s: { name: string }) =>
        ({ title: "Title", layout: "Layout", default_tab: "Start tab", show_search: "Show search", show_budget: "Show API budget" })[s.name] ?? s.name}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}

if (!customElements.get("dine-out-planner-card-editor")) {
  customElements.define("dine-out-planner-card-editor", DineOutPlannerCardEditor);
}
