import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Utils
import { generateSlug } from "@/utils/slug";

// Helper functions
import { navigateToGpuPage } from "../../test-utils/navigateToGpuPage";

test.describe("testing the GPU details page navigation arrows buttons", () => {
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

  test("both navigation arrows should be present when there is a next and previous card available", async ({
    page,
  }) => {
    // Navigate to a card data page
    const gpu = sampleData[1];
    await navigateToGpuPage(page, gpu);

    // Assert both arrow buttons are visible
    await expect(page.getByRole("link", { name: "◀" })).toBeVisible();
    await expect(page.getByRole("link", { name: "▶" })).toBeVisible();
  });

  test("the previous navigation arrow should not be present on the first list entry", async ({
    page,
  }) => {
    // Navigate to the first entry of the list
    const gpu = sampleData[0];
    await navigateToGpuPage(page, gpu);

    // Assert only the next arrow button is visible
    await expect(page.getByRole("link", { name: "◀" })).not.toBeVisible();
    await expect(page.getByRole("link", { name: "▶" })).toBeVisible();
  });

  test("the next navigation arrow should not be present on the last list entry", async ({
    page,
  }) => {
    // Navigate to the last entry of the list
    const gpu = sampleData[sampleData.length - 1];
    await navigateToGpuPage(page, gpu);

    // Assert only the previous arrow button is visible
    await expect(page.getByRole("link", { name: "◀" })).toBeVisible();
    await expect(page.getByRole("link", { name: "▶" })).not.toBeVisible();
  });

  test("the nav arrows should navigate between the default list when there is no search query", async ({
    page,
  }) => {
    // Navigate to the first GPU page
    await navigateToGpuPage(page, sampleData[0]);

    // Confirm all of the pages are the next search results
    for (let i = 1; i < sampleData.length; i++) {
      // Navigate to the next page
      await page.getByRole("link", { name: "▶" }).click();

      // Guards against cards with no line
      const fullModelName = sampleData[i].gpuline
        ? `${sampleData[i].manufacturer} ${sampleData[i].gpuline} ${sampleData[i].model}`
        : `${sampleData[i].manufacturer} ${sampleData[i].model}`;

      // Confirm the current page is from the next search result card
      await expect(
        page.locator("div").filter({ hasText: fullModelName }).first(),
      ).toBeVisible();
    }
  });

  test("the nav arrows should navigate between the search results when there is a search query", async ({
    page,
  }) => {
    const searchQuery = "radeon";

    // Filter the sample data based on the search query param
    const searchResults = sampleData.filter((g) =>
      `${g.manufacturer} ${g.gpuline} ${g.model}`
        .toLowerCase()
        .includes(searchQuery),
    );

    const slug = generateSlug(
      `${searchResults[0].manufacturer} ${searchResults[0].gpuline} ${searchResults[0].model}`,
    );

    // Insert a search query within the URL params
    await page.goto(`/gpus/${slug}?query=${searchQuery}`);

    // Confirm if the current page is the correct one
    await expect(page).toHaveTitle(
      new RegExp(
        `${searchResults[0].manufacturer} ${searchResults[0].gpuline} ${searchResults[0].model} | gpu manager`,
        "i",
      ),
    );
    await expect(
      page
        .locator("div")
        .filter({
          hasText: `${searchResults[0].manufacturer} ${searchResults[0].gpuline} ${searchResults[0].model}`,
        })
        .first(),
    ).toBeVisible();

    // Confirm all of the pages are the next search results
    for (let i = 1; i < searchResults.length; i++) {
      // Navigate to the next page
      await page.getByRole("link", { name: "▶" }).click();

      // Confirm the current page is from the next search result card
      await expect(
        page
          .locator("div")
          .filter({
            hasText: `${searchResults[i].manufacturer} ${searchResults[i].gpuline} ${searchResults[i].model}`,
          })
          .first(),
      ).toBeVisible();
    }
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
