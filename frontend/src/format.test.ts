import { describe, expect, it } from "vitest";
import { fmtCountdown, fmtDistance, fmtDuration, fmtTime, ringFraction, trafficColor } from "./format";

describe("format", () => {
  it("formats durations", () => {
    expect(fmtDuration(22 * 60)).toBe("22 min");
    expect(fmtDuration(65 * 60)).toBe("1 h 05");
    expect(fmtDuration(30)).toBe("1 min");
  });

  it("formats a countdown as h:mm", () => {
    const now = new Date("2026-12-18T18:00:00+07:00");
    expect(fmtCountdown(new Date("2026-12-18T18:42:00+07:00"), now)).toBe("0:42");
    expect(fmtCountdown(new Date("2026-12-18T20:05:30+07:00"), now)).toBe("2:05");
    expect(fmtCountdown(new Date("2026-12-18T17:00:00+07:00"), now)).toBe("now");
  });

  it("maps traffic levels to theme colours", () => {
    expect(trafficColor("green")).toContain("--dop-green");
    expect(trafficColor("red")).toContain("--dop-red");
    expect(trafficColor(undefined)).toContain("--dop-muted");
  });

  it("derives ring fraction from the hours snapshot", () => {
    expect(ringFraction({ status: "open", fraction_remaining: 0.4 } as any)).toBe(0.4);
    expect(ringFraction({ status: "open", fraction_remaining: null } as any)).toBe(1);
    expect(ringFraction({ status: "closed", fraction_remaining: null } as any)).toBe(0);
    expect(ringFraction(null)).toBe(0);
  });

  it("formats distance and time", () => {
    expect(fmtDistance(0.42)).toBe("420 m");
    expect(fmtDistance(12.34)).toBe("12.3 km");
    expect(fmtTime("2026-12-18T21:30:00+07:00", "Asia/Bangkok")).toBe("21:30");
  });
});
