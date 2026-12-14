import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("framer-motion");

import { SkillsBento } from "@/components/sections/SkillsBento";
import { skillCategories } from "@/data/skills";

describe("SkillsBento", () => {
  it("renders the section with id 'skills'", () => {
    const { container } = render(<SkillsBento />);
    expect(container.querySelector("#skills")).toBeInTheDocument();
  });

  it("renders a labeled row for every skill category", () => {
    render(<SkillsBento />);
    // categories are rendered via their i18n key (mock returns the key)
    for (const key of ["frontend", "ai", "backend", "testing", "devopsTools"]) {
      expect(screen.getByText(key)).toBeInTheDocument();
    }
  });

  it("renders every category's skills as one dot-separated line, each name kept whole", () => {
    render(<SkillsBento />);
    for (const category of skillCategories) {
      const line = screen.getByText(category.skills[0]!).parentElement!;
      expect(line).toHaveTextContent(category.skills.join(" · "));
      expect(screen.getByText(category.skills[0]!)).toHaveClass("whitespace-nowrap");
    }
  });

  it("renders the highlight stats and community block", () => {
    render(<SkillsBento />);
    for (const [value, key] of [
      ["300+", "prs"],
      ["274", "trunk"],
    ]) {
      expect(screen.getByText(value!)).toBeInTheDocument();
      expect(screen.getByText(`stats.${key}`)).toBeInTheDocument();
    }
    expect(screen.getByText("community.title")).toBeInTheDocument();
    expect(screen.getByText("community.text")).toBeInTheDocument();
  });

  it("leaves out the borrowed star count", () => {
    render(<SkillsBento />);
    expect(screen.queryByText("stats.stars")).not.toBeInTheDocument();
  });
});
