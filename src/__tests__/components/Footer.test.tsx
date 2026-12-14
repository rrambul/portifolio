import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("@/lib/scroll", () => ({
  scrollToSection: vi.fn(),
}));

import { scrollToSection } from "@/lib/scroll";

// Mock siteConfig
vi.mock("@/config/site", () => ({
  siteConfig: {
    name: "Test User",
    host: "renanrambul.dev",
    links: {
      github: "https://github.com/testuser",
      linkedin: "https://www.linkedin.com/in/testuser/",
      email: "test@example.com",
    },
  },
}));

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}));

import { Footer } from "@/components/ui/Footer";
import { navItems } from "@/lib/nav";

/** Put a homepage section in the document so anchors resolve to a scroll. */
function mountSection(id: string) {
  const section = document.createElement("div");
  section.id = id;
  document.body.appendChild(section);
}

beforeEach(() => {
  push.mockClear();
  vi.mocked(scrollToSection).mockClear();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("Footer", () => {
  it("renders the footer", () => {
    const { container } = render(<Footer />);
    const footer = container.querySelector("footer");
    expect(footer).toBeInTheDocument();
  });

  it("renders the wordmark", () => {
    render(<Footer />);
    expect(screen.getByText("renanrambul.dev")).toBeInTheDocument();
  });

  it("renders social links with correct hrefs", () => {
    render(<Footer />);
    const links = screen.getAllByRole("link");
    const hrefs = links.map((l) => l.getAttribute("href"));
    expect(hrefs).toContain("https://github.com/testuser");
    expect(hrefs).toContain("https://www.linkedin.com/in/testuser/");
    expect(hrefs).toContain("mailto:test@example.com");
  });

  it("opens external social links in a new tab but not the mailto", () => {
    render(<Footer />);

    for (const label of ["GitHub", "LinkedIn"]) {
      const link = screen.getByLabelText(label);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    const email = screen.getByLabelText("Email");
    expect(email).not.toHaveAttribute("target");
    expect(email).not.toHaveAttribute("rel");
  });

  it("sends the wordmark to the top of the homepage, like the nav brand", () => {
    render(<Footer />);
    fireEvent.click(screen.getByText("renanrambul.dev"));
    expect(push).toHaveBeenCalledWith("/en");
  });

  it("lists the same items as the nav bar, under the nav's labels", () => {
    render(<Footer />);
    for (const item of navItems) {
      expect(screen.getByRole("button", { name: item.id })).toBeInTheDocument();
    }
  });

  it("scrolls to the matching section when a quick link is clicked on the homepage", () => {
    for (const id of ["about", "experience", "projects", "contact"]) mountSection(id);
    render(<Footer />);
    for (const id of ["about", "experience", "projects", "contact"]) {
      fireEvent.click(screen.getByRole("button", { name: id }));
      expect(scrollToSection).toHaveBeenCalledWith(id);
    }
    expect(push).not.toHaveBeenCalled();
  });

  it("routes to the homepage anchor from a page without sections, and to /learning", () => {
    // The /learning page renders the footer but none of the homepage sections,
    // so a quick link has nothing to scroll to and must navigate instead.
    render(<Footer />);
    fireEvent.click(screen.getByRole("button", { name: "projects" }));
    expect(push).toHaveBeenCalledWith("/en#projects");
    fireEvent.click(screen.getByRole("button", { name: "learning" }));
    expect(push).toHaveBeenCalledWith("/en/learning");
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("links the commit a deployed build was made from", async () => {
    vi.stubEnv("NEXT_PUBLIC_COMMIT_SHA", "abc1234");
    vi.resetModules();
    const { Footer: BuiltFooter } = await import("@/components/ui/Footer");
    render(<BuiltFooter />);
    const link = screen.getByRole("link", { name: /build/ });
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/rrambul/portifolio/commit/abc1234"
    );
    vi.unstubAllEnvs();
  });

  it("prints no build line when the build has no commit", () => {
    render(<Footer />);
    expect(screen.queryByText(/build/)).not.toBeInTheDocument();
    expect(screen.queryByText("v4.2.0")).not.toBeInTheDocument();
  });

  it("renders copyright with current year", () => {
    render(<Footer />);
    const year = new Date().getFullYear().toString();
    const copyright = screen.getByText((content) => content.includes(year));
    expect(copyright).toBeInTheDocument();
  });
});
