import { describe, it, expect } from "vitest";
import { formatMonth, formatPeriod, formatPlace } from "@/lib/period";

describe("formatMonth", () => {
  it("writes a short month and the year in English", () => {
    expect(formatMonth("2025-01", "en")).toBe("Jan 2025");
  });

  it("drops the abbreviation dot and the 'de' in Portuguese", () => {
    expect(formatMonth("2026-09", "pt")).toBe("set 2026");
  });
});

describe("formatPeriod", () => {
  it("joins two months", () => {
    expect(formatPeriod({ start: "2023-09", end: "2025-01" }, "en", "Present")).toBe(
      "Sep 2023 - Jan 2025"
    );
  });

  it("uses the caller's word for a period with no end", () => {
    expect(formatPeriod({ start: "2025-01" }, "pt", "Atual")).toBe("jan 2025 - Atual");
  });
});

describe("formatPlace", () => {
  it("names the country in the visitor's language", () => {
    const place = { city: "Ribeirão Preto", region: "São Paulo", country: "BR" };
    expect(formatPlace(place, "en")).toBe("Ribeirão Preto, São Paulo, Brazil");
    expect(formatPlace(place, "pt")).toBe("Ribeirão Preto, São Paulo, Brasil");
  });

  it("leaves out a missing city", () => {
    expect(formatPlace({ region: "Arizona", country: "US" }, "pt")).toBe(
      "Arizona, Estados Unidos"
    );
  });
});
