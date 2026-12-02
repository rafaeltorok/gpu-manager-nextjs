import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Tests
test.describe("testing the Comparison page", () => {
  test.beforeAll(async ({ request }) => {
    // Reset the database before adding the sample data
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();

    // Populate the test database with the sample data
    for (const gpu of sampleData) {
      const response = await request.post("/api/gpus", {
        data: { ...gpu },
      });

      expect(response.ok()).toBeTruthy();
    }
  });

  test.beforeEach(async ({ page }) => {
    // Navigate to the Comparison page
    await page.goto("/gpus/compare");

    // Confirm the current page is the correct one
    await expect(page).toHaveTitle(
      /compare specs and performance | gpu manager/i,
    );
    await expect(page.getByText(/first card/i)).toBeVisible();
    await expect(page.getByText(/second card/i)).toBeVisible();
  });

  test("the comparison controls are rendered correctly", async ({ page }) => {
    // Assert the card selectors are present
    await expect(
      page.getByRole("combobox", { name: /first card: open popup/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("combobox", { name: /second card: open popup/i }),
    ).toBeVisible();

    // Assert the comparison controls are present
    await expect(page.getByRole("button", { name: /confirm/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /swap/i })).toBeVisible();
  });

  test("the table sections should be present", async ({ page }) => {
    // Assert the table is present on the page
    await expect(
      page.locator("form[aria-label='Comparison table']"),
    ).toBeVisible();

    // Assert the correct sections are present within the table
    await expect(page.getByText(/^difference \(in %\)$/i)).toBeVisible();
    await expect(page.getByText(/^specifications$/i)).toBeVisible();
    await expect(page.getByText(/^clock speeds$/i)).toBeVisible();
    await expect(page.getByText(/^theoretical performance$/i)).toBeVisible();
    await expect(page.getByText(/^override clock speeds$/i)).toBeVisible();

    // Assert the override mode controls are present
    await expect(page.getByRole("button", { name: /override/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /reset/i })).toBeVisible();
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
