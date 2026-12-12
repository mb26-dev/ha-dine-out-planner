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

  it("compact layout shows at most 3 tiles", async () => {
    const el = await mount<any>("dine-out-planner-card", {});
    el.setConfig({ type: "custom:dine-out-planner-card", layout: "compact" });
    el.hass = fakeHass(many);
    await el.updateComplete;
    await el.updateComplete;
    expect(qa(el, "dop-fav-tile")).toHaveLength(3);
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
    const banner = await mount("dop-event-banner", { event: event() });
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
