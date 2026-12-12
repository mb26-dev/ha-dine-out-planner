import type { HoursSnapshot } from "./types";

export function fmtDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h} h ${String(m).padStart(2, "0")}`;
}

export function fmtCountdown(target: Date, now: Date = new Date()): string {
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return "now";
  const mins = Math.floor(diff / 60000);
  return `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
}

export function trafficColor(level: string | undefined | null): string {
  switch (level) {
    case "green":
      return "var(--dop-green)";
    case "yellow":
      return "var(--dop-amber)";
    case "red":
      return "var(--dop-red)";
    default:
      return "var(--dop-muted)";
  }
}

export function ringFraction(snap: HoursSnapshot | null): number {
  if (!snap || !snap.is_open && !["open", "closing_soon", "special_hours_today"].includes(snap.status)) return 0;
  return snap.fraction_remaining ?? 1;
}

export function fmtDistance(km: number | null | undefined): string {
  if (km === null || km === undefined) return "";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export function fmtTime(iso: string | null | undefined, timeZone?: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(new Date(iso));
}

export function fmtDay(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone }).format(new Date(iso));
}
