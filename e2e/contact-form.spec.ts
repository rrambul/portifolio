import { test, expect } from "@playwright/test";
import en from "../src/messages/en/index.json";

const form = en.contact.form;
const SUBMIT = { name: form.submit };

test.describe("Contact Form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en");
    await page.locator("#contact").scrollIntoViewIfNeeded();
  });

  test("shows validation errors when submitting empty form", async ({ page }) => {
    await page.getByRole("button", SUBMIT).click();
    await expect(page.getByText(form.error.nameRequired)).toBeVisible();
    await expect(page.getByText(form.error.emailRequired)).toBeVisible();
    await expect(page.getByText(form.error.messageRequired)).toBeVisible();
  });

  test("shows email validation error for invalid email", async ({ page }) => {
    await page.locator("#contact").getByLabel("Name").fill("John Doe");
    await page.locator("#contact").getByLabel("Email").fill("not-an-email");
    await page.locator("#contact").getByLabel("Message").fill("This is a valid test message");
    await page.getByRole("button", SUBMIT).click();
    await expect(page.getByText(form.error.emailInvalid)).toBeVisible();
  });

  test("shows error for short message", async ({ page }) => {
    await page.locator("#contact").getByLabel("Name").fill("John Doe");
    await page.locator("#contact").getByLabel("Email").fill("john@example.com");
    await page.locator("#contact").getByLabel("Message").fill("short");
    await page.getByRole("button", SUBMIT).click();
    await expect(page.getByText(form.error.messageShort.replace("{min}", "10"))).toBeVisible();
  });

  test("clears field error after correcting input", async ({ page }) => {
    // Submit empty to trigger errors
    await page.getByRole("button", SUBMIT).click();
    await expect(page.getByText(form.error.nameRequired)).toBeVisible();

    // Fill name to clear error
    await page.locator("#contact").getByLabel("Name").fill("John Doe");
    await expect(page.getByText(form.error.nameRequired)).not.toBeVisible();
  });

  test("a valid field keeps the neutral border after blur", async ({ page }) => {
    const nameInput = page.locator("#contact").getByLabel("Name");
    await nameInput.fill("John Doe");
    await nameInput.blur();
    await expect(nameInput).toHaveClass(/border-zinc-500/);
    await expect(nameInput).not.toHaveAttribute("aria-invalid", "true");
  });

  test("input fields receive red border on invalid input after blur", async ({ page }) => {
    const nameInput = page.locator("#contact").getByLabel("Name");
    // Touch the field via fill/clear first (Playwright waits for it to be
    // editable, which guarantees React has hydrated and attached onBlur)
    // before blurring empty — otherwise a bare focus/blur can fire before
    // hydration and the touched/error state never registers.
    await nameInput.fill("x");
    await nameInput.clear();
    await nameInput.blur();
    await expect(nameInput).toHaveClass(/border-red-700/);
    await expect(nameInput).toHaveAttribute("aria-invalid", "true");
  });

  test("form inputs are disabled while submitting", async ({ page }) => {
    // Intercept the API call to hold it
    await page.route("/api/contact", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.fulfill({ status: 200, json: { success: true } });
    });

    await page.locator("#contact").getByLabel("Name").fill("John Doe");
    await page.locator("#contact").getByLabel("Email").fill("john@example.com");
    await page.locator("#contact").getByLabel("Message").fill("This is a valid test message");
    await page.getByRole("button", SUBMIT).click();

    // Inputs should be disabled during submission
    await expect(page.locator("#contact").getByLabel("Name")).toBeDisabled();
    await expect(page.locator("#contact").getByLabel("Email")).toBeDisabled();
    await expect(page.locator("#contact").getByLabel("Message")).toBeDisabled();
  });

  test("shows success message after successful submission", async ({ page }) => {
    // Mock the API to return success
    await page.route("/api/contact", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, id: "test-123" }),
      });
    });

    await page.locator("#contact").getByLabel("Name").fill("John Doe");
    await page.locator("#contact").getByLabel("Email").fill("john@example.com");
    await page.locator("#contact").getByLabel("Message").fill("This is a valid test message");
    await page.getByRole("button", SUBMIT).click();

    await expect(page.getByRole("heading", { name: form.success })).toBeFocused();
    // It stays until the visitor asks for a new form.
    await page.waitForTimeout(5500);
    await expect(page.getByText(form.success)).toBeVisible();
  });

  test("shows error message after failed submission", async ({ page }) => {
    // Mock the API to return error
    await page.route("/api/contact", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Failed to send message" }),
      });
    });

    await page.locator("#contact").getByLabel("Name").fill("John Doe");
    await page.locator("#contact").getByLabel("Email").fill("john@example.com");
    await page.locator("#contact").getByLabel("Message").fill("This is a valid test message");
    await page.getByRole("button", SUBMIT).click();

    // Scoped: Next's route announcer is also a role="alert" region.
    const alert = page.locator("#contact").getByRole("alert");
    await expect(alert).toContainText(form.errorTitle);
    // The form and everything typed into it are still there to retry.
    await expect(page.locator("#contact").getByLabel("Name")).toHaveValue("John Doe");
    await expect(alert.getByRole("link")).toHaveAttribute(
      "href",
      /^mailto:/
    );
  });
});
