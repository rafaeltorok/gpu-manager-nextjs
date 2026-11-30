import { test, expect } from "@playwright/test";
import { sampleData } from "../data/sampleData";

// Tests
test.describe("testing the GPU list page", () => {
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

  test.describe("basic list functionality", () => {
    test.beforeEach(async ({ page }) => {
      // Access the main page
      await page.goto("/gpus");
    });

    test("the cards should be present within the list", async ({ page }) => {
      // Check if all GPUs from the first page are present on the list
      for (let i = 0; i < 8; i++) {
        const gpu = sampleData[i];

        // Assert the visibility by the full model name
        await expect(
          page.getByRole("link", {
            name: `${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`,
          }),
        ).toBeVisible();
      }
    });

    test("a card can be clicked on", async ({ page }) => {
      // Click on a graphics card
      await page.getByRole("link", { name: "NVIDIA GeForce RTX 3060" }).click();

      // Assert the current page is the correct one
      await expect(page).toHaveTitle(/nvidia geforce rtx 3060 | gpu manager/i);
      await expect(
        page
          .locator("div")
          .filter({ hasText: /nvidia geforce rtx 3060/i })
          .first(),
      ).toBeVisible();
    });

    test("the return button should go back to the list page", async ({
      page,
    }) => {
      // Click on a graphics card
      await page.getByRole("link", { name: "NVIDIA GeForce RTX 3060" }).click();

      // Confirm if the current page is the correct one
      await expect(page).toHaveTitle(/nvidia geforce rtx 3060 | gpu manager/i);
      await expect(
        page
          .locator("div")
          .filter({ hasText: /nvidia geforce rtx 3060/i })
          .first(),
      ).toBeVisible();

      // Click on the return button
      await page.getByRole("link", { name: /return/i }).click();

      // Assert it has returned to the list view
      await expect(page).toHaveTitle(/gpus | gpu manager/i);
      await expect(
        page.getByRole("link", { name: "NVIDIA GeForce RTX 3060" }),
      ).toBeVisible();
    });

    test("should display a message when there are no cards available", async ({
      page,
      request,
    }) => {
      // Remove all cards from the database
      const resetResponse = await request.post("/api/tests/reset");
      expect(resetResponse.ok()).toBeTruthy();

      // Refresh the page
      await page.goto("/gpus");

      // Assert a proper message is being displayed
      await expect(
        page.getByRole("heading", { name: /no graphics cards are available/i }),
      ).toBeVisible();
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
