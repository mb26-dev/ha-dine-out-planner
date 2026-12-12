import { num, safeImage, safeUrl } from "./format";
import type { FavouriteState, NextEvent, PlannerState, RouteInfo, SearchResult } from "./types";

const TAG = /^[a-z_]{1,32}$/;

function cleanRoute(r: RouteInfo | null | undefined): RouteInfo | null {
  if (!r) return null;
  const duration = num(r.duration_s);
  if (duration === null) return null;
  const level = ["green", "yellow", "red"].includes(r.traffic_level) ? r.traffic_level : "green";
  return {
    duration_s: duration,
    static_duration_s: num(r.static_duration_s) ?? duration,
    distance_m: num(r.distance_m) ?? 0,
    delay_s: num(r.delay_s) ?? 0,
    traffic_level: level,
    fetched_at: String(r.fetched_at ?? ""),
  };
}

export function cleanFav(f: FavouriteState): FavouriteState {
  const l = f.links ?? ({} as FavouriteState["links"]);
  const maps = safeUrl(l.maps);
  let reserve = safeUrl(l.reserve, true);
  let kind = l.reserve_kind;
  if (!reserve) {
    reserve = maps;
    kind = "maps";
  }
  return {
    ...f,
    name: String(f.name ?? ""),
    cuisine: typeof f.cuisine === "string" && TAG.test(f.cuisine) ? f.cuisine : "restaurant",
    note: f.note == null ? null : String(f.note),
    rating: num(f.rating),
    rating_count: num(f.rating_count),
    distance_km: num(f.distance_km),
    route: cleanRoute(f.route),
    week: Array.isArray(f.week) ? f.week : [],
    photo: safeImage(f.photo) || null,
    links: {
      ...l,
      nav_google: safeUrl(l.nav_google),
      nav_waze: safeUrl(l.nav_waze) || null,
      maps,
      website: safeUrl(l.website) || null,
      call: safeUrl(l.call, true) || null,
      reserve,
      reserve_kind: ["own", "website", "call", "maps"].includes(kind) ? kind : "maps",
    },
  };
}

export function cleanEvent(e: NextEvent | null): NextEvent | null {
  if (!e) return null;
  return {
    ...e,
    name: String(e.name ?? ""),
    summary: String(e.summary ?? ""),
    nav: safeUrl(e.nav),
    route: cleanRoute(e.route),
    alternatives: Array.isArray(e.alternatives) ? e.alternatives.map((a) => ({ place_id: String(a.place_id), name: String(a.name) })) : [],
  };
}

export function cleanResult(r: SearchResult): SearchResult {
  return {
    ...r,
    name: String(r.name ?? ""),
    cuisine: typeof r.cuisine === "string" && TAG.test(r.cuisine) ? r.cuisine : "restaurant",
    rating: num(r.rating),
    distance_km: num(r.distance_km),
  };
}

export function cleanState(s: PlannerState): PlannerState {
  return {
    ...s,
    favourites: (s.favourites ?? []).map(cleanFav),
    next_event: cleanEvent(s.next_event),
    radius_km: num(s.radius_km) ?? 30,
    travel_mode: s.travel_mode === "walk" || s.travel_mode === "two_wheeler" ? s.travel_mode : "drive",
    budget: { ...s.budget, max_pct: Math.max(0, Math.round(num(s.budget?.max_pct) ?? 0)) },
  };
}
