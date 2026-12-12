export type Status =
  | "open"
  | "closing_soon"
  | "closed"
  | "opens_soon"
  | "special_hours_today"
  | "temporarily_closed"
  | "permanently_closed"
  | "unknown";

export interface HoursSnapshot {
  status: Status;
  is_open: boolean | null;
  closes_at: string | null;
  opens_at: string | null;
  today_text: string | null;
  special_day: boolean;
  fraction_remaining: number | null;
}

export interface DayBand {
  date: string;
  weekday: string;
  today: boolean;
  open: string | null;
  close: string | null;
  special: boolean;
  known: boolean;
}

export interface RouteInfo {
  duration_s: number;
  static_duration_s: number;
  distance_m: number;
  delay_s: number;
  traffic_level: "green" | "yellow" | "red";
  fetched_at: string;
}

export interface Links {
  nav_google: string;
  nav_waze: string | null;
  reserve: string;
  reserve_kind: "own" | "website" | "call" | "maps";
  reservable_hint: boolean | null;
  call: string | null;
  maps: string;
  website: string | null;
}

export interface FavouriteState {
  place_id: string;
  name: string;
  cuisine: string;
  note: string | null;
  own_link: string | null;
  order: number;
  known: boolean;
  hours: HoursSnapshot | null;
  week: DayBand[];
  rating: number | null;
  rating_count: number | null;
  address: string | null;
  distance_km: number | null;
  route: RouteInfo | null;
  links: Links;
  photo: string | null;
  has_photo: boolean;
}

export interface Origin {
  lat: number;
  lng: number;
  source: "home" | "gps" | "home_fallback";
  person: string | null;
  age_min: number | null;
}

export interface NextEvent {
  uid: string;
  summary: string;
  start: string;
  end: string;
  place_id: string;
  name: string;
  status: "ok" | "closes_early" | "closed" | "special_hours" | "unknown";
  closes_at: string | null;
  alternatives: { place_id: string; name: string }[];
  leave_by: string | null;
  route: RouteInfo | null;
  nav: string;
}

export interface Cuisine {
  tag: string;
  label: string;
  icon: string;
}

export interface PlannerState {
  origin: Origin | null;
  favourites: FavouriteState[];
  nearby: string[];
  radius_km: number;
  next_event: NextEvent | null;
  budget: { max_pct: number; usage: Record<string, { count: number; limit: number; pct: number; warn: boolean }> };
  cuisines: Cuisine[];
  nav_app: "google" | "waze" | "both";
  travel_mode?: "drive" | "two_wheeler" | "walk";
  now: string;
}

export interface SearchResult {
  place_id: string;
  name: string;
  cuisine: string;
  address: string | null;
  distance_km: number | null;
  rating: number | null;
  open_now: boolean | null;
  is_favourite: boolean;
}

export interface CardConfig {
  type: string;
  title?: string;
  layout?: "full" | "compact";
  show_budget?: boolean;
  show_search?: boolean;
  default_tab?: "nearby" | "all";
  language?: string;
  frame?: "default" | "gold";
}

export interface HomeAssistantLike {
  connection: {
    subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => void>;
    sendMessagePromise<T>(msg: Record<string, unknown>): Promise<T>;
  };
  states: Record<string, { state: string; attributes: Record<string, unknown> }>;
  config: { time_zone: string };
  locale?: { language: string };
  language?: string;
  themes?: { darkMode?: boolean };
}
