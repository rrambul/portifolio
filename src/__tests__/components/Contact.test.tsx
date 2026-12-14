import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock next-intl. `rich` renders the key followed by the `link` chunk, so the
// mailto link in the description is checkable without real copy.
vi.mock("next-intl", () => {
  const t = Object.assign((key: string) => key, {
    rich: (
      key: string,
      values: { email: string; link: (chunks: React.ReactNode) => React.ReactNode }
    ) => (
      <>
        {key} {values.link(values.email)}
      </>
    ),
  });
  return { useTranslations: () => t };
});

// Mock framer-motion
vi.mock("framer-motion");

// Mock AnimatedContactForm
vi.mock("@/components/ui/AnimatedContactForm", () => ({
  AnimatedContactForm: () => <div data-testid="contact-form" />,
}));

import { Contact } from "@/components/sections/Contact";
import { siteConfig } from "@/config/site";

describe("Contact", () => {
  it("renders the section with id 'contact'", () => {
    const { container } = render(<Contact />);
    const section = container.querySelector("#contact");
    expect(section).toBeInTheDocument();
  });

  it("renders the title", () => {
    render(<Contact />);
    expect(screen.getByText("title")).toBeInTheDocument();
  });

  it("renders the description with the direct email as a mailto link", () => {
    render(<Contact />);
    expect(screen.getByText(/description/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: siteConfig.links.email });
    expect(link).toHaveAttribute("href", `mailto:${siteConfig.links.email}`);
  });

  it("renders the AnimatedContactForm", () => {
    render(<Contact />);
    expect(screen.getByTestId("contact-form")).toBeInTheDocument();
  });
});
