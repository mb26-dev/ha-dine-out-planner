import { afterEach, describe, expect, it, vi } from "vitest";
import "../card";
import "./open-ring";
import "./week-band";
import "./fav-tile";
import "./event-banner";
import { event, fav, state } from "../fixtures";

async function mount<T extends HTMLElement>(tag: string, props: Record<string, unknown>): Promise<T> {
  const el = document.createElement(tag) as T & { updateComplete: Promise<unknown> };
  Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const q = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel);
const qa = (el: Element, sel: string) => Array.from(el.shadowRoot!.querySelectorAll(sel));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("open-ring", () => {
  it("sets a status class", async () => {
    const el = await mount("dop-open-ring", { hours: fav().hours, icon: "italian" });
    expect(q(el, ".ring")!.classList.contains("s-open")).toBe(true);
    const closed = await mount("dop-open-ring", { hours: { ...fav().hours!, status: "closing_soon" }, icon: "italian" });
    expect(q(closed, ".ring")!.classList.contains("s-closing_soon")).toBe(true);
  });
});

describe("week-band", () => {
  it("marks today and special days", async () => {
    const el = await mount("dop-week-band", { days: fav().week });
    const days = qa(el, ".day");
    expect(days).toHaveLength(7);
    expect(days[0].classList.contains("today")).toBe(true);
    expect(days[2].classList.contains("special")).toBe(true);
    expect(days[3].classList.contains("closed")).toBe(true);
  });
});

describe("fav-tile", () => {
  it("renders the navigate link from the backend links", async () => {
    const f = fav();
    const el = await mount("dop-fav-tile", { fav: f, expanded: true, navApp: "google" });
    const nav = q(el, "a.nav") as HTMLAnchorElement;
    expect(nav.getAttribute("href")).toBe(f.links.nav_google);
    expect(q(el, ".delay")!.textContent).toContain("+3");
  });

  it("shows a reserve/call action from reserve_kind", async () => {
    const el = await mount("dop-fav-tile", { fav: fav(), expanded: true, navApp: "google" });
    expect((q(el, "a.reserve") as HTMLAnchorElement).textContent).toContain("Call");
  });
});

describe("event-banner", () => {
  it("is not rendered without an event in the next 24 h", async () => {
    const none = await mount("dop-event-banner", { event: null });
    expect(q(none, ".banner")).toBeNull();
    const later = await mount("dop-event-banner", { event: event({ start: new Date(Date.now() + 30 * 3600e3).toISOString() }) });
    expect(q(later, ".banner")).toBeNull();
    const soon = await mount("dop-event-banner", { event: event({ status: "closed", alternatives: [{ place_id: "p2", name: "Luigi" }] }) });
    expect(q(soon, ".banner")).not.toBeNull();
    expect(q(soon, ".pill")!.textContent).toContain("Closed that day");
    expect(qa(soon, ".alt")).toHaveLength(1);
  });
});

function fakeHass(s: ReturnType<typeof state>) {
  return {
    connection: {
      subscribeMessage: (cb: (m: unknown) => void) => {
        cb(s);
        return Promise.resolve(() => undefined);
      },
      sendMessagePromise: () => Promise.resolve({ url: null }),
    },
    states: { "sun.sun": { state: "above_horizon", attributes: {} }, "zone.home": { state: "0", attributes: { friendly_name: "Home" } } },
    config: { time_zone: "Asia/Bangkok" },
  };
}

describe("card", () => {
  const many = state({
    favourites: Array.from({ length: 6 }, (_, i) => fav({ place_id: `p${i}`, name: `Place ${i}` })),
    nearby: Array.from({ length: 6 }, (_, i) => `p${i}`),
  });

  it("compact layout shows every open favourite nearby", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card", layout: "compact" });
    el.hass = fakeHass(many);
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, "dop-fav-tile")).toHaveLength(6);
  });

  it("compact layout hides closed favourites", async () => {
    const mixed = state({
      favourites: Array.from({ length: 6 }, (_, i) => fav({ place_id: `p${i}`, name: `Place ${i}`, ...(i < 2 ? { hours: { ...fav().hours!, status: "closed", is_open: false } } : {}) })),
      nearby: Array.from({ length: 6 }, (_, i) => `p${i}`),
    });
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card", layout: "compact" });
    el.hass = fakeHass(mixed);
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, "dop-fav-tile")).toHaveLength(4);
  });

  it("compact layout says so when nothing nearby is open", async () => {
    const shut = state({
      favourites: Array.from({ length: 3 }, (_, i) => fav({ place_id: `p${i}`, name: `Place ${i}`, hours: { ...fav().hours!, status: "closed", is_open: false } })),
      nearby: Array.from({ length: 3 }, (_, i) => `p${i}`),
    });
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card", layout: "compact" });
    el.hass = fakeHass(shut);
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, "dop-fav-tile")).toHaveLength(0);
    expect(q(el, ".empty")!.textContent).toContain("Nothing open nearby right now.");
  });

  it("full layout shows all nearby tiles with entrance animation", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(many);
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, "dop-fav-tile")).toHaveLength(6);
    expect(qa(el, ".anim").length).toBeGreaterThan(0);
  });

  it("reduced motion removes animation classes", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(many);
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, ".anim")).toHaveLength(0);
  });

  it("shows 'from home' when no fresh location exists", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(state({ origin: { lat: 0, lng: 0, source: "home_fallback", person: null, age_min: null } }));
    await el.updateComplete;
    await el.updateComplete;
    expect(q(el, ".origin")!.textContent).toContain("from home");
  });
});

describe("search-bar", () => {
  it("emits a search on Enter with the chosen radius", async () => {
    await import("./search-bar");
    const el = await mount<any>("dop-search-bar", { cuisines: state().cuisines });
    const got: any[] = [];
    el.addEventListener("search", (e: CustomEvent) => got.push(e.detail));
    (q(el, ".radius") as HTMLButtonElement).click();
    await el.updateComplete;
    const input = q(el, "input") as HTMLInputElement;
    input.value = "sushi";
    input.dispatchEvent(new Event("input"));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(got).toEqual([{ query: "sushi", openNow: false, radius: 10 }]);
  });
});

describe("hostile data", () => {
  it("never renders javascript: links and drops unsafe photo urls", async () => {
    const f = fav({
      links: { ...fav().links, reserve: "javascript:alert(1)", reserve_kind: "own", maps: "javascript:alert(2)", nav_google: "javascript:alert(3)" },
    });
    const el = await mount("dop-fav-tile", { fav: f, expanded: true, navApp: "google", photo: "https://x/a');background:url(//evil" });
    for (const a of qa(el, "a")) expect((a.getAttribute("href") ?? "").toLowerCase()).not.toContain("javascript");
    expect(q(el, ".photo")).toBeNull();
  });

  it("survives text where numbers are expected and an empty cuisine", async () => {
    const f = fav({ rating: "4.5x" as any, distance_km: "far" as any, cuisine: "" });
    const el = await mount("dop-fav-tile", { fav: f, expanded: false, navApp: "google" });
    expect(q(el, "h3")!.textContent).toContain("Roma");
  });

  it("card normalises a broken budget value", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(state({ budget: { max_pct: "lots" as any, usage: {} } }));
    await el.updateComplete;
    await el.updateComplete;
    expect(q(el, "footer")!.textContent).toContain("API budget 0 %");
  });
});

describe("brand icons", () => {
  it("banner shows the dinner icon and tiles show action icons", async () => {
    // Next 19:00 in Bangkok that is between 1 h and 25 h away, so the banner shows and it is dinner time.
    const start = new Date(Date.now() + 3600e3);
    start.setUTCMinutes(0, 0, 0);
    while (start.getUTCHours() !== 12) start.setUTCHours(start.getUTCHours() + 1);
    const ev = event({ start: start.toISOString(), end: new Date(start.getTime() + 5400e3).toISOString(), leave_by: null });
    const banner = await mount("dop-event-banner", { event: ev, timeZone: "Asia/Bangkok" });
    expect(q(banner, 'img[src$="/dine_out_planner/icons/dinner-evening.svg"]')).not.toBeNull();
    const tile = await mount("dop-fav-tile", { fav: fav({ links: { ...fav().links, reserve: "https://book.example", reserve_kind: "website" } }), expanded: true, navApp: "google" });
    expect(q(tile, 'a.reserve img[src$="reservation-booked.svg"]')).not.toBeNull();
    expect(q(tile, '.drive img[src$="drive-parking.svg"]')).not.toBeNull();
  });

  it("empty list shows the dine-out illustration", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(state({ favourites: [], nearby: [] }));
    await el.updateComplete;
    await el.updateComplete;
    expect(q(el, '.empty img[src$="dine-out.svg"]')).not.toBeNull();
  });
});

describe("translations", () => {
  it("tile speaks the language it is given", async () => {
    const el = await mount("dop-fav-tile", { fav: fav(), expanded: true, navApp: "google", lang: "de" });
    expect(q(el, ".status")!.textContent).toContain("Geöffnet bis 22:00");
    expect(q(el, ".sub")!.textContent).toContain("Italienisch");
    expect((q(el, "a.nav") as HTMLElement).textContent).toContain("Navigieren");
    expect((q(el, "a.reserve") as HTMLElement).textContent).toContain("Anrufen");
    expect(q(el, ".hours")!.textContent).toMatch(/Do/);
  });

  it("week band shows localized weekday names from the date", async () => {
    const el = await mount("dop-week-band", { days: fav().week, lang: "fr" });
    expect(qa(el, ".day > span")[0].textContent).toMatch(/^ve/i);
  });

  it("week band uses the short Thai day abbreviations", async () => {
    const el = await mount("dop-week-band", { days: fav().week, lang: "th" });
    expect(qa(el, ".day > span").map((x) => x.textContent!.trim())).toEqual(["ศ", "ส", "อา*", "จ", "อ", "พ", "พฤ"]);
  });

  it("banner pill and search bar are translated", async () => {
    const banner = await mount("dop-event-banner", { event: event({ status: "closed" }), lang: "es" });
    expect(q(banner, ".pill")!.textContent).toContain("Cerrado ese día");
    await import("./search-bar");
    const bar = await mount<any>("dop-search-bar", { cuisines: state().cuisines, lang: "th" });
    expect((q(bar, "input") as HTMLInputElement).placeholder).toBe("ค้นหาร้านอาหารหรือประเภทอาหาร");
    expect(bar.shadowRoot.textContent).toContain("อิตาเลียน");
  });

  it("card follows the user's language and the card setting overrides it", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = { ...fakeHass(state()), language: "de" };
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, ".tab")[1].textContent).toContain("Alle Favoriten (1)");
    el.setConfig({ type: "custom:dine-out-planner-card", language: "zh" });
    await el.updateComplete;
    expect(qa(el, ".tab")[1].textContent).toContain("全部收藏 (1)");
  });
});

describe("more brand icons", () => {
  it("status uses open-now / closed-later and walking uses walking-distance", async () => {
    const open = await mount("dop-fav-tile", { fav: fav(), expanded: false, navApp: "google" });
    expect(q(open, '.status img[src$="open-now.svg"]')).not.toBeNull();
    const shut = await mount("dop-fav-tile", { fav: fav({ hours: { ...fav().hours!, status: "closed", is_open: false } }), expanded: false, navApp: "google" });
    expect(q(shut, '.status img[src$="closed-later.svg"]')).not.toBeNull();
    const walk = await mount("dop-fav-tile", { fav: fav(), expanded: false, navApp: "google", travelMode: "walk" });
    expect(q(walk, '.drive img[src$="walking-distance.svg"]')).not.toBeNull();
  });

  it("banner icon follows the time of day", async () => {
    const { mealIcon } = await import("./event-banner");
    expect(mealIcon(8)).toBe("breakfast-coffee");
    expect(mealIcon(13)).toBe("lunch-sun");
    expect(mealIcon(19)).toBe("dinner-evening");
  });

  it("search chips for cafe, seafood and thai use the illustrated icons", async () => {
    await import("./search-bar");
    const cuisines = [
      { tag: "cafe", label: "Café", icon: "cafe" },
      { tag: "seafood", label: "Seafood", icon: "seafood" },
      { tag: "thai", label: "Thai", icon: "thai" },
    ];
    const bar = await mount<any>("dop-search-bar", { cuisines });
    expect(q(bar, '.chip img[src$="breakfast-coffee.svg"]')).not.toBeNull();
    expect(q(bar, '.chip img[src$="seafood-grill.svg"]')).not.toBeNull();
    expect(q(bar, '.chip img[src$="street-food.svg"]')).not.toBeNull();
  });
});

describe("frame option", () => {
  it("is plain by default and gold when chosen", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(state());
    await el.updateComplete;
    expect(el.getAttribute("frame")).toBe("default");
    el.setConfig({ type: "custom:dine-out-planner-card", frame: "gold" });
    await el.updateComplete;
    expect(el.getAttribute("frame")).toBe("gold");
  });
});

describe("even tile layout", () => {
  it("puts rating and travel time under the status, not in a side column", async () => {
    const el = await mount("dop-fav-tile", { fav: fav(), expanded: false, navApp: "google" });
    expect(q(el, ".right")).toBeNull();
    const meta = q(el, ".text .meta")!;
    expect(meta.querySelector(".rating")).not.toBeNull();
    expect(meta.querySelector(".drive")).not.toBeNull();
  });

  it("wraps the status icon in a light chip so dark icons stay readable", async () => {
    const shut = await mount("dop-fav-tile", { fav: fav({ hours: { ...fav().hours!, status: "closed", is_open: false } }), expanded: false, navApp: "google" });
    expect(q(shut, ".status .ico img[src$='closed-later.svg']")).not.toBeNull();
  });

  it("the open tile takes the whole row", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass(state());
    await el.updateComplete;
    await el.updateComplete;
    const tile = q(el, "dop-fav-tile") as HTMLElement;
    expect(tile.classList.contains("wide")).toBe(false);
    el._expanded = state().favourites[0].place_id;
    await el.updateComplete;
    expect((q(el, "dop-fav-tile") as HTMLElement).classList.contains("wide")).toBe(true);
  });
});

describe("no empty banner slot", () => {
  it("leaves the banner out when there is no upcoming dinner", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card" });
    el.hass = fakeHass({ ...state(), next_event: null });
    await el.updateComplete;
    await el.updateComplete;
    expect(q(el, "dop-event-banner")).toBeNull();
  });
});

describe("far-away dinner", () => {
  it("hides the banner host when the dinner is more than a day away", async () => {
    const start = new Date(Date.now() + 3 * 24 * 3600e3).toISOString();
    const el = await mount("dop-event-banner", { event: event({ start, end: start, leave_by: null }) });
    expect(el.hasAttribute("hidden")).toBe(true);
    const near = await mount("dop-event-banner", { event: event() });
    expect(near.hasAttribute("hidden")).toBe(false);
  });
});
