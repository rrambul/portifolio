import { describe, it, expect } from "vitest";
import { education } from "@/data/education";

describe("education", () => {
  it("contains at least one entry", () => {
    expect(education.length).toBeGreaterThan(0);
  });

  it("each entry has required fields", () => {
    for (const entry of education) {
      expect(entry.id).toBeTruthy();
      expect(entry.institution).toBeTruthy();
    }
  });

  it("each entry has a unique id", () => {
    const ids = education.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lists the in-progress MBA at Full Cycle", () => {
    const mba = education.find((e) => e.id === "fullCycleMba");
    expect(mba?.institution).toBe("Full Cycle");
    expect(mba?.status).toBe("in-progress");
    expect(mba?.period).toEqual({ start: "2026-09", end: "2028-05" });
  });
});
