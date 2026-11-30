import { beforeEach, describe, expect, it } from "vitest";
import { campusFlowKeys, deleteMyData, exportMyData, listStoredData } from "./privacy.ts";

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("campusflow.week10.localProjects", "[]");
  localStorage.setItem("campusflow.week05.localProjects", "[]");
  localStorage.setItem("other-app.token", "abc");
});

describe("privacy helpers", () => {
  it("finds only CampusFlow keys, also from old weeks", () => {
    expect(campusFlowKeys(localStorage)).toEqual([
      "campusflow.week05.localProjects",
      "campusflow.week10.localProjects",
    ]);
  });

  it("deletes CampusFlow data and leaves other apps alone", () => {
    expect(deleteMyData(localStorage)).toBe(2);
    expect(campusFlowKeys(localStorage)).toEqual([]);
    expect(localStorage.getItem("other-app.token")).toBe("abc");
  });

  it("does not put other apps' data into the export", () => {
    const json = exportMyData(localStorage, new Date("2026-11-30T09:00:00Z"));
    expect(json).not.toContain("other-app");
    expect(json).toContain("campusflow.week10.localProjects");
  });

  it("uses the given date as exportedAt", () => {
    const json = exportMyData(localStorage, new Date("2026-11-30T09:00:00Z"));
    expect(json).toContain('"exportedAt": "2026-11-30T09:00:00.000Z"');
    expect(json).toContain('"app": "CampusFlow"');
  });

  it("exports broken JSON as text and does not throw", () => {
    localStorage.setItem("campusflow.week09.weatherConsent", "{oops");
    const json = exportMyData(localStorage, new Date("2026-11-30T09:00:00Z"));
    expect(() => exportMyData(localStorage, new Date("2026-11-30T09:00:00Z"))).not.toThrow();
    expect(json).toContain('"campusflow.week09.weatherConsent": "{oops"');
  });

  it("counts bytes in UTF-8, not characters", () => {
    localStorage.setItem("campusflow.week10.note", "ā");
    const items = listStoredData(localStorage);
    const note = items.find((item) => item.key === "campusflow.week10.note");
    expect(note?.bytes).toBe(2);
  });
});
