import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { sampleData } from "../data/sampleData";

// Helper functions
async function assertNavBarVisible(page: Page) {
  await expect(page.getByRole("link", { name: /home/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /gpus/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /compare/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /add new/i })).toBeVisible();
}

// Tests
test.describe("testing the home page", () => {
  test.beforeAll(async ({ request }) => {
    // Reset the database before running adding the sample data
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
    // Access the main page
    await page.goto("/");
  });

  test("the page title is correct", async ({ page }) => {
    // Assert the page title is correct
    await expect(page).toHaveTitle(/gpu manager/i);
  });

  test("the content is displayed on the main page", async ({ page }) => {
    // Assert the main page content is being rendered
    await expect(
      page.getByRole("heading", { name: /gpu manager/i }),
    ).toBeVisible();
    await expect(page.getByText(/full-stack next.js/i)).toBeVisible();
    await expect(page.getByText(/mongodb/i)).toBeVisible();
    await expect(page.getByText(/features/i)).toBeVisible();
  });

  test("the footer is present on the main page", async ({ page }) => {
    // Assert the correct text content is present within the footer element
    await expect(
      page.getByText(/developed by rafael g\. torok \(2026\)/i),
    ).toBeVisible();
    await expect(page.getByText(/github profile/i)).toBeVisible();
  });

  test.describe("testing the navigation bar", () => {
    test("the navigation bar is visible", async ({ page }) => {
      // Assert the navigation links are visible
      await assertNavBarVisible(page);
    });

    test("the nav bar works", async ({ page }) => {
      // Click on a nav bar link
      await page.getByRole("link", { name: /gpus/i }).click();

      // Assert the URL matches the respective selected link
      await expect(page).toHaveURL(/gpus/);

      // Confirm the correct current page title is visible
      await expect(page).toHaveTitle(/gpus | gpu manager/i);

      // Return to the main page
      await page.getByRole("link", { name: /home/i }).click();

      // Assert the home page title is visible
      await expect(
        page.getByRole("heading", { name: /gpu manager/i }),
      ).toBeVisible();
    });

    test("the nav bar should be visible on the Pokémon list pages", async ({
      page,
    }) => {
      // Navigate to the GPU list page
      await page.goto("/gpus");

      // Confirm the correct the correct page is being displayed
      await expect(page).toHaveTitle(/gpus | gpu manager/i);

      // Assert the nav bar links are visible
      await assertNavBarVisible(page);
    });

    test("the nav bar should be visible inside a GPU data page", async ({
      page,
    }) => {
      // Navigate to a GPU info page
      await page.goto("/gpus/nvidia-geforce-rtx-3060");

      // Confirm it is the correct one
      await expect(page).toHaveTitle(/nvidia geforce rtx 3060 | gpu manager/i);
      await expect(
        page
          .locator("div")
          .filter({ hasText: /nvidia geforce rtx 3060/i })
          .first(),
      ).toBeVisible();

      // Assert the nav bar links are visible
      await assertNavBarVisible(page);
    });

    test("the nav bar should be visible on the comparison page", async ({
      page,
    }) => {
      // Navigate to the comparison page
      await page.goto("/gpus/compare");

      // Confirm it is on the correct page
      await expect(page).toHaveTitle(
        /compare specs and performance | gpu manager/i,
      );
      await expect(page.getByText(/first card/i)).toBeVisible();
      await expect(page.getByText(/second card/i)).toBeVisible();

      // Assert the nav bar links are visible
      await assertNavBarVisible(page);
    });

    test("the nav bar should be visible on the add new page", async ({
      page,
    }) => {
      // Navigate to the comparison page
      await page.goto("/gpus/add");

      // Confirm it is on the correct page
      await expect(page).toHaveTitle(/add new graphics card | gpu manager/i);
      await expect(page.getByText(/add new graphics card/i)).toBeVisible();
      await expect(page.getByRole("button", { name: /add/i })).toBeVisible();

      // Assert the nav bar links are visible
      await assertNavBarVisible(page);
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
