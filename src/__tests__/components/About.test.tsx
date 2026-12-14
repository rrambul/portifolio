import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}));

// Mock framer-motion
vi.mock("framer-motion");

import { About } from "@/components/sections/About";

describe("About", () => {
  it("renders the section with id 'about'", () => {
    const { container } = render(<About />);
    const section = container.querySelector("#about");
    expect(section).toBeInTheDocument();
  });

  it("renders the headline, not the bare section name", () => {
    render(<About />);
    expect(screen.getByRole("heading", { level: 2, name: "headline" })).toBeInTheDocument();
  });

  it("renders the short lead, leaving the long summary to the CV", () => {
    render(<About />);
    expect(screen.getByText("lead")).toBeInTheDocument();
    expect(screen.queryByText("content")).not.toBeInTheDocument();
  });

  it("renders three info cards", () => {
    render(<About />);
    expect(screen.getByText("personal.title")).toBeInTheDocument();
    expect(screen.getByText("technical.title")).toBeInTheDocument();
    expect(screen.getByText("languages.title")).toBeInTheDocument();
  });

  it("renders card content", () => {
    render(<About />);
    expect(screen.getByText("personal.content")).toBeInTheDocument();
    expect(screen.getByText("technical.content")).toBeInTheDocument();
    expect(screen.getByText("languages.content")).toBeInTheDocument();
  });
});
