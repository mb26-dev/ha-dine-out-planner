import type { HomeAssistantLike, PlannerState, SearchResult } from "./types";

const P = "dine_out_planner";

export function subscribeState(hass: HomeAssistantLike, cb: (s: PlannerState) => void): Promise<() => void> {
  return hass.connection.subscribeMessage<PlannerState>(cb, { type: `${P}/subscribe` });
}

export function search(hass: HomeAssistantLike, query: string, openNow: boolean, radiusKm?: number) {
  const msg: Record<string, unknown> = { type: `${P}/search`, query, open_now: openNow };
  if (radiusKm) msg.radius_km = radiusKm;
  return hass.connection.sendMessagePromise<{ query: string; cuisine: string | null; results: SearchResult[] }>(msg);
}

export function addFavourite(hass: HomeAssistantLike, placeId: string, name?: string, cuisine?: string) {
  return hass.connection.sendMessagePromise<{ added: boolean; reservable: boolean | null }>({
    type: `${P}/favourite/add`,
    place_id: placeId,
    ...(name ? { name } : {}),
    ...(cuisine ? { cuisine } : {}),
  });
}

export function removeFavourite(hass: HomeAssistantLike, placeId: string) {
  return hass.connection.sendMessagePromise({ type: `${P}/favourite/remove`, place_id: placeId });
}

export function refreshRoutes(hass: HomeAssistantLike, force = false) {
  return hass.connection.sendMessagePromise<{ refreshed: boolean }>({ type: `${P}/refresh_routes`, force });
}

export function photo(hass: HomeAssistantLike, placeId: string) {
  return hass.connection.sendMessagePromise<{ url: string | null }>({ type: `${P}/photo`, place_id: placeId });
}
