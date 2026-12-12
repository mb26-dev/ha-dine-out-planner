import type { FavouriteState, NextEvent, PlannerState } from "./types";

export function fav(over: Partial<FavouriteState> = {}): FavouriteState {
  return {
    place_id: "ChIJ_roma",
    name: "Roma Ao Nang",
    cuisine: "italian",
    note: null,
    own_link: null,
    order: 0,
    known: true,
    hours: { status: "open", is_open: true, closes_at: "2026-12-18T22:00:00+07:00", opens_at: null, today_text: "Thursday: 11:00 – 22:00", special_day: false, fraction_remaining: 0.4 },
    week: Array.from({ length: 7 }, (_, i) => ({
      date: `2026-12-${18 + i}`,
      weekday: ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"][i],
      today: i === 0,
      open: i === 3 ? null : "11:00",
      close: i === 3 ? null : "22:00",
      special: i === 2,
      known: true,
    })),
    rating: 4.4,
    rating_count: 812,
    address: "Ao Nang, Krabi",
    distance_km: 1.2,
    route: { duration_s: 540, static_duration_s: 360, distance_m: 4100, delay_s: 180, traffic_level: "red", fetched_at: "2026-12-18T12:00:00Z" },
    links: {
      nav_google: "https://www.google.com/maps/dir/?api=1&destination=Roma%20Ao%20Nang&destination_place_id=ChIJ_roma&travelmode=driving&dir_action=navigate",
      nav_waze: "https://waze.com/ul?ll=8.03,98.82&navigate=yes",
      reserve: "tel:+6675123456",
      reserve_kind: "call",
      reservable_hint: null,
      call: "tel:+6675123456",
      maps: "https://maps.google.com/?cid=1",
      website: null,
    },
    photo: null,
    has_photo: false,
    ...over,
  };
}

export function event(over: Partial<NextEvent> = {}): NextEvent {
  return {
    uid: "u1",
    summary: "Dinner",
    start: new Date(Date.now() + 3 * 3600e3).toISOString(),
    end: new Date(Date.now() + 4.5 * 3600e3).toISOString(),
    place_id: "ChIJ_roma",
    name: "Roma Ao Nang",
    status: "ok",
    closes_at: null,
    alternatives: [],
    leave_by: new Date(Date.now() + 2.5 * 3600e3).toISOString(),
    route: null,
    nav: "https://www.google.com/maps/dir/?api=1&destination=Roma",
    ...over,
  };
}

export function state(over: Partial<PlannerState> = {}): PlannerState {
  return {
    origin: { lat: 8.03, lng: 98.82, source: "home", person: "person.magnus", age_min: 1 },
    favourites: [fav()],
    nearby: ["ChIJ_roma"],
    radius_km: 30,
    next_event: null,
    budget: { max_pct: 12, usage: {} },
    cuisines: [
      { tag: "italian", label: "Italian", icon: "italian" },
      { tag: "thai", label: "Thai", icon: "thai" },
    ],
    nav_app: "google",
    now: new Date().toISOString(),
    ...over,
  };
}
