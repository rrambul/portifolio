import { test, expect } from "@playwright/test";
import en from "../src/messages/en/index.json";

test.describe("Homepage Sections", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en");
  });

  test("renders Hero section with name and CTA", async ({ page }) => {
    await expect(page.getByText("Renan Rambul").first()).toBeVisible();
    await expect(page.getByText("Software Engineer").first()).toBeVisible();
    await expect(page.getByText("Get in touch").first()).toBeVisible();
  });

  test("CTA button scrolls to contact section", async ({ page }) => {
    await page.getByRole("button", { name: "Get in touch" }).click();
    await expect(page.locator("#contact")).toBeInViewport();
  });

  test("renders social links in hero", async ({ page }) => {
    const githubLink = page.locator('a[href*="github.com"]').first();
    const linkedinLink = page.locator('a[href*="linkedin.com"]').first();
    const emailLink = page.locator('a[href^="mailto:"]').first();

    await expect(githubLink).toBeVisible();
    await expect(linkedinLink).toBeVisible();
    await expect(emailLink).toBeVisible();
  });

  test("social links open in new tab", async ({ page }) => {
    const githubLink = page.locator('a[href*="github.com"]').first();
    await expect(githubLink).toHaveAttribute("target", "_blank");
    await expect(githubLink).toHaveAttribute("rel", /noopener/);
  });

  test("renders About section with cards", async ({ page }) => {
    await page.locator("#about").scrollIntoViewIfNeeded();
    await expect(page.getByText(en.about.headline)).toBeVisible();
    await expect(page.getByText("Personal").first()).toBeVisible();
    await expect(page.getByText("Technical").first()).toBeVisible();
    await expect(page.getByText("Languages").first()).toBeVisible();
  });

  test("renders Experience section", async ({ page }) => {
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await expect(page.getByText(en.experience.headline)).toBeVisible();
  });

  test("renders Education section with the MBA in progress", async ({ page }) => {
    await page.locator("#education").scrollIntoViewIfNeeded();
    await expect(page.getByText("MBA, Software Architecture")).toBeVisible();
    // Exact: the module summary below also mentions Full Cycle by name.
    await expect(
      page.locator("#education").getByText("Full Cycle", { exact: true })
    ).toBeVisible();
  });

  test("renders Projects section with project cards", async ({ page }) => {
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(page.locator("#projects")).toBeVisible();
    // Projects section should have content
    await expect(page.locator("#projects")).not.toBeEmpty();
  });

  test("renders Contact section with form", async ({ page }) => {
    const contact = page.locator("#contact");
    await contact.scrollIntoViewIfNeeded();
    await expect(contact.getByLabel("Name")).toBeVisible();
    await expect(contact.getByLabel("Email")).toBeVisible();
    await expect(contact.getByLabel("Message")).toBeVisible();
    await expect(contact.getByRole("button", { name: en.contact.form.submit })).toBeVisible();
  });

  test("renders Footer with navigation links", async ({ page }) => {
    const footer = page.locator("footer");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeVisible();
    await expect(footer.locator('a[href*="github.com"]')).toBeVisible();
  });
});
