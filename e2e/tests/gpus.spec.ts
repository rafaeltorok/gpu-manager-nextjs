import { test, expect } from "@playwright/test";
import { sampleData } from "../data/sampleData";

test.describe("testing the GPU list page", () => {
  test.beforeEach(async ({ page, request }) => {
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

    // Access the GPU list page
    await page.goto("/gpus");
  });

  test.describe("list rendering", () => {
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

  test.describe("list functionality", () => {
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

      // Assert it has been returned to the list view
      await expect(page).toHaveTitle(/gpus | gpu manager/i);
      await expect(
        page.getByRole("link", { name: "NVIDIA GeForce RTX 3060" }),
      ).toBeVisible();
    });

    test("the return button should preserve any available search query params", async ({
      page,
    }) => {
      // Access a data page with a present search param
      await page.goto("/gpus/nvidia-geforce-rtx-3060?query=rtx");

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

      // Assert the correct query param is present
      await expect(page).toHaveURL((url) => {
        const params = url.searchParams;
        return params.has("query") && params.get("query") === "rtx";
      });
    });
  });

  test.describe("the cards counter", () => {
    test("the counter should display the total amount of available cards by default", async ({
      page,
    }) => {
      await expect(
        page.getByText(
          new RegExp(`available graphics cards: ${sampleData.length}`, "i"),
        ),
      ).toBeVisible();
    });

    test("when there is a search query present, it should display the amount of search results instead", async ({
      page,
    }) => {
      const searchTerm = "rtx";

      // Add a search query into the URL params
      await page.goto(`/gpus?query=${searchTerm}`);

      // Filter the sample data to get the correct amount of search results
      const searchResults = sampleData.filter((g) => {
        return `${g.manufacturer} ${g.gpuline} ${g.model}`
          .toLowerCase()
          .includes(searchTerm);
      });

      // Confirm the correct amount of search results is being displayed
      await expect(
        page.getByText(
          new RegExp(`search results: ${searchResults.length}`, "i"),
        ),
      ).toBeVisible();
    });

    test("when there are no graphics cards available, the counter should not be rendered", async ({
      page,
      request,
    }) => {
      // Remove all cards from the database
      const resetResponse = await request.post("/api/tests/reset");
      expect(resetResponse.ok()).toBeTruthy();

      // Refresh the page
      await page.goto("/gpus");

      // Assert the counter is not present within the page
      await expect(
        page.getByText(/available graphics cards:/i),
      ).not.toBeVisible();
    });

    test("when no search results were found, it should display 0", async ({
      page,
    }) => {
      const searchTerm = "none";

      // Add the search query into the URL params
      await page.goto(`/gpus?query=${searchTerm}`);

      // Confirm the amount of search results found is being displayed as 0
      await expect(page.getByText(/search results: 0/i)).toBeVisible();
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
