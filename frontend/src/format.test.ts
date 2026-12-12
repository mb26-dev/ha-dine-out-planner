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

describe("safety and restaurant time", () => {
  it("shows the restaurant's own wall-clock time, not HA's time zone", async () => {
    const { fmtTime } = await import("./format");
    expect(fmtTime("2026-12-18T22:00:00+01:00", "Asia/Bangkok")).toBe("22:00");
  });

  it("only allows safe link schemes", async () => {
    const { safeUrl } = await import("./format");
    expect(safeUrl("https://maps.google.com/x")).toBe("https://maps.google.com/x");
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl(" JaVaScRiPt:alert(1)")).toBe("");
    expect(safeUrl("tel:+6675123456")).toBe("");
    expect(safeUrl("tel:+6675123456", true)).toBe("tel:+6675123456");
    expect(safeUrl("line://ti/p/@roma", true)).toBe("line://ti/p/@roma");
    expect(safeUrl(42 as any)).toBe("");
  });

  it("only allows https image urls without quotes or brackets", async () => {
    const { safeImage } = await import("./format");
    expect(safeImage("https://lh3.googleusercontent.com/p/abc")).toBe("https://lh3.googleusercontent.com/p/abc");
    expect(safeImage("https://x/a');background:url(//evil")).toBe("");
    expect(safeImage("http://x/a.jpg")).toBe("");
    expect(safeImage(null)).toBe("");
  });
});
