import { LitElement, html } from "lit";
import { LANGS, LANG_NAMES, resolveLang, t, type Key, type Lang } from "./i18n";
import type { CardConfig } from "./types";

function schema(lang: Lang) {
  return [
    { name: "title", selector: { text: {} } },
    {
      name: "layout",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "full", label: t(lang, "ed_layout_full") },
            { value: "compact", label: t(lang, "ed_layout_compact") },
          ],
        },
      },
    },
    {
      name: "default_tab",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "nearby", label: t(lang, "ed_tab_nearby") },
            { value: "all", label: t(lang, "ed_tab_all") },
          ],
        },
      },
    },
    {
      name: "frame",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "default", label: t(lang, "ed_frame_default") },
            { value: "gold", label: t(lang, "ed_frame_gold") },
          ],
        },
      },
    },
    {
      name: "language",
      selector: {
        select: {
          mode: "dropdown",
          options: [{ value: "auto", label: t(lang, "ed_language_auto") }, ...LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] }))],
        },
      },
    },
    { name: "show_search", selector: { boolean: {} } },
    { name: "show_budget", selector: { boolean: {} } },
  ];
}

const LABELS: Record<string, Key> = {
  title: "ed_title",
  layout: "ed_layout",
  default_tab: "ed_start_tab",
  language: "ed_language",
  frame: "ed_frame",
  show_search: "ed_show_search",
  show_budget: "ed_show_budget",
};

export class DineOutPlannerCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  hass: { language?: string; locale?: { language?: string } } | undefined;
  _config: CardConfig = { type: "custom:dine-out-planner-card" };

  setConfig(config: CardConfig) {
    this._config = config;
  }

  private _changed(ev: CustomEvent) {
    const config = { ...ev.detail.value };
    if (config.language === "auto") delete config.language;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  render() {
    // The editor speaks the user's language, not the language picked for the card.
    const lang = resolveLang(undefined, this.hass);
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ layout: "full", default_tab: "nearby", show_search: true, show_budget: true, language: "auto", frame: "default", ...this._config }}
      .schema=${schema(lang)}
      .computeLabel=${(s: { name: string }) => (LABELS[s.name] ? t(lang, LABELS[s.name]) : s.name)}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}

if (!customElements.get("dine-out-planner-card-editor")) {
  customElements.define("dine-out-planner-card-editor", DineOutPlannerCardEditor);
}
