import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";

// Mock next-themes
const mockSetTheme = vi.fn();
let mockTheme = "dark";
vi.mock("next-themes", () => ({
  useTheme: () => ({
    theme: mockTheme,
    setTheme: mockSetTheme,
    resolvedTheme: mockTheme,
  }),
}));

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

// Mock framer-motion to render plain elements
vi.mock("framer-motion");

import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";

describe("ThemeSwitcher", () => {
  beforeEach(() => {
    mockTheme = "dark";
    mockSetTheme.mockClear();
  });

  it("holds its space with a hidden placeholder before mount (hydration guard)", () => {
    // SSR rendering never runs useEffect, so `mounted` stays false. The
    // placeholder is the button's size, so the header does not shift.
    const html = renderToStaticMarkup(<ThemeSwitcher />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("h-9 w-9");
    expect(html).not.toContain("<button");
  });

  it("renders when mounted", () => {
    render(<ThemeSwitcher />);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });

  it("has aria-label for toggling to light mode when dark", () => {
    render(<ThemeSwitcher />);
    const button = screen.getByRole("button");
    // Named for the action, not the state.
    expect(button).toHaveAttribute("aria-label", "switchToLight");
  });

  it("calls setTheme with 'light' when dark theme is active", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(screen.getByRole("button"));
    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("calls setTheme with 'dark' when light theme is active", () => {
    mockTheme = "light";
    render(<ThemeSwitcher />);
    fireEvent.click(screen.getByRole("button"));
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });
});
