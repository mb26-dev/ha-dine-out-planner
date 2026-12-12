import { describe, expect, it } from "vitest";
import { LANGS, STRINGS, cuisineLabel, resolveLang, t, weekdayShort } from "./i18n";

describe("resolveLang", () => {
  it("prefers the card setting over the user's language", () => {
    expect(resolveLang({ language: "th" }, { language: "de" })).toBe("th");
  });

  it("follows the user's Home Assistant language when set to auto", () => {
    expect(resolveLang({ language: "auto" }, { language: "de" })).toBe("de");
    expect(resolveLang({}, { locale: { language: "fr" }, language: "de" })).toBe("fr");
  });

  it("maps regional and script variants to the base language", () => {
    expect(resolveLang({}, { language: "zh-Hans" })).toBe("zh");
    expect(resolveLang({}, { language: "es-419" })).toBe("es");
    expect(resolveLang({}, { language: "de-CH" })).toBe("de");
  });

  it("falls back to English for languages without a translation", () => {
    expect(resolveLang({}, { language: "pl" })).toBe("en");
    expect(resolveLang({}, undefined)).toBe("en");
  });
});

describe("t", () => {
  it("fills placeholders", () => {
    expect(t("de", "open_until", { t: "22:30" })).toBe("Geöffnet bis 22:30");
    expect(t("en", "tab_all", { n: 6 })).toBe("All favourites (6)");
  });

  it("falls back to English for a missing key", () => {
    expect(t("th", "__missing__" as never)).toBe("__missing__");
  });

  it("has every English key in every language", () => {
    const keys = Object.keys(STRINGS.en).sort();
    for (const l of LANGS) {
      expect(Object.keys(STRINGS[l]).sort(), l).toEqual(keys);
    }
  });

  it("keeps the same placeholders in every translation", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const l of LANGS) {
      for (const [k, v] of Object.entries(STRINGS.en)) {
        expect(ph(STRINGS[l][k as keyof typeof STRINGS.en]), `${l}.${k}`).toBe(ph(v));
      }
    }
  });
});

describe("weekdayShort and cuisineLabel", () => {
  it("names the weekday of a date in the chosen language", () => {
    expect(weekdayShort("2026-12-12", "en")).toBe("Sat");
    expect(weekdayShort("2026-12-12", "de")).toMatch(/^Sa/);
    expect(weekdayShort("2026-12-12", "th")).toMatch(/ส/);
  });

  it("translates cuisine tags and keeps unknown labels", () => {
    expect(cuisineLabel("italian", "de", "Italian")).toBe("Italienisch");
    expect(cuisineLabel("italian", "zh", "Italian")).toBe("意大利菜");
    expect(cuisineLabel("fusion", "de", "Fusion")).toBe("Fusion");
  });
});
