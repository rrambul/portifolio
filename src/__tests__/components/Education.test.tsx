import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}));

vi.mock("framer-motion");

import { Education } from "@/components/sections/Education";
import { education } from "@/data/education";
import { formatPeriod } from "@/lib/period";

describe("Education", () => {
  it("renders the section with id 'education'", () => {
    const { container } = render(<Education />);
    expect(container.querySelector("#education")).toBeInTheDocument();
  });

  it("renders the headline and the self-taught subtitle", () => {
    render(<Education />);
    expect(screen.getByText("headline")).toBeInTheDocument();
    expect(screen.getByText("subtitle")).toBeInTheDocument();
  });

  it("renders a degree, institution and note for every entry", () => {
    render(<Education />);
    for (const entry of education) {
      expect(
        screen.getByText(`entries.${entry.id}.degree`)
      ).toBeInTheDocument();
      expect(screen.getByText(entry.institution)).toBeInTheDocument();
      expect(
        screen.getByText(`entries.${entry.id}.note`)
      ).toBeInTheDocument();
    }
  });

  it("shows the period and the live marker for an in-progress program", () => {
    render(<Education />);
    const current = education.filter((e) => e.status === "in-progress");
    expect(current.length).toBeGreaterThan(0);
    for (const entry of current) {
      expect(
        screen.getByText(formatPeriod(entry.period!, "en", "present"))
      ).toBeInTheDocument();
    }
    expect(screen.getAllByText("inProgress")).toHaveLength(current.length);
  });
});
