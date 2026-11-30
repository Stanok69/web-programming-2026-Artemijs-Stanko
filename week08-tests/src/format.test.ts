import { describe, expect, it } from "vitest";
import { daysUntil, formatDate, splitDate } from "./format.ts";
import { describeWeather } from "./weather.ts";

describe("daysUntil", () => {
  const today = new Date(2026, 10, 16); // 16. novembris; JS mēneši sākas ar 0

  it("returns 0 for today", () => {
    expect(daysUntil("2026-11-16", today)).toBe(0);
  });

  it("counts days into the future", () => {
    expect(daysUntil("2026-11-20", today)).toBe(4);
  });

  it("returns a negative number for a past date", () => {
    expect(daysUntil("2026-11-11", today)).toBe(-5);
  });

  it("counts across a month boundary", () => {
    expect(daysUntil("2026-12-01", today)).toBe(15);
  });

  it("ignores the time of day", () => {
    expect(daysUntil("2026-11-17", new Date(2026, 10, 16, 23, 59))).toBe(1);
  });

  it("returns 0 for an invalid date", () => {
    expect(daysUntil("not-a-date", today)).toBe(0);
  });
});

describe("date formatting", () => {
  it("splits an ISO date into a day and an uppercase month", () => {
    expect(splitDate("2026-12-01")).toEqual({ day: "1", month: "DEC" });
  });

  it("formats an ISO date as a short label", () => {
    expect(formatDate("2026-12-01")).toBe("Dec 1");
  });
});

describe("describeWeather", () => {
  it.each([
    [0, "Clear sky"],
    [63, "Moderate rain"],
    [42, "Unknown conditions"],
  ])("code %i → %s", (code, text) => {
    expect(describeWeather(code)).toBe(text);
  });
});
