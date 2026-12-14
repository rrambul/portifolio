import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

const NOTES = ["Built things", "Shipped features", "Fixed bugs", "Wrote docs", "Ran migrations"];

// Translation function that also supports `.raw` for array values, and appends
// passed values ("showMore count:2") so counts stay checkable.
const t = Object.assign(
  (key: string, values?: Record<string, unknown>) =>
    values
      ? `${key} ${Object.entries(values)
          .map(([k, v]) => `${k}:${v}`)
          .join(" ")}`
      : key,
  {
    raw: (key: string) => {
      if (key.endsWith("responsibilities")) return NOTES;
      if (key.endsWith("skills")) return ["React", "TypeScript"];
      return key;
    },
  }
);

vi.mock("next-intl", () => ({
  useTranslations: () => t,
  useLocale: () => "en",
}));

vi.mock("framer-motion");

import { Experience } from "@/components/sections/Experience";
import { experiences } from "@/data/experiences";
import { formatPeriod, formatPlace } from "@/lib/period";

describe("Experience", () => {
  it("renders the section with id 'experience'", () => {
    const { container } = render(<Experience />);
    expect(container.querySelector("#experience")).toBeInTheDocument();
  });

  it("renders the headline and the release count", () => {
    render(<Experience />);
    expect(screen.getByRole("heading", { level: 2, name: "headline" })).toBeInTheDocument();
    expect(screen.getByText(`releases count:${experiences.length}`)).toBeInTheDocument();
  });

  it("renders every company from the data", () => {
    render(<Experience />);
    for (const exp of experiences) {
      expect(screen.getByText(exp.company)).toBeInTheDocument();
    }
  });

  it("formats each period, place and work mode for the locale", () => {
    render(<Experience />);
    const first = experiences[0]!;
    expect(screen.getByText(formatPeriod(first.period, "en", "present"))).toBeInTheDocument();
    expect(screen.getAllByText(formatPlace(first.place, "en")).length).toBeGreaterThan(0);
    expect(screen.getAllByText(`modes.${first.mode}`).length).toBeGreaterThan(0);
  });

  it("renders each role's summary", () => {
    render(<Experience />);
    for (const exp of experiences) {
      expect(screen.getByText(`companies.${exp.id}.summary`)).toBeInTheDocument();
    }
  });

  it("shows three notes per role and folds the rest behind a toggle", () => {
    render(<Experience />);
    expect(screen.getAllByText("Fixed bugs")).toHaveLength(experiences.length);
    expect(screen.queryByText("Wrote docs")).not.toBeInTheDocument();

    const toggles = screen.getAllByRole("button", { name: "showMore count:2" });
    expect(toggles).toHaveLength(experiences.length);
    expect(toggles[0]).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggles[0]!);
    expect(screen.getAllByText("Wrote docs")).toHaveLength(1);
    const less = screen.getByRole("button", { name: "showLess" });
    expect(less).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(less);
    expect(screen.queryByText("Wrote docs")).not.toBeInTheDocument();
  });

  it("renders the stack as one dot-separated line", () => {
    render(<Experience />);
    expect(screen.getAllByText("React")).toHaveLength(experiences.length);
    expect(screen.getAllByText("TypeScript")[0]!.parentElement).toHaveTextContent(
      "React · TypeScript"
    );
  });
});
