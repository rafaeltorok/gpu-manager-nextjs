import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { sampleData } from "../data/sampleData";

async function assertPaginationControls(page: Page) {
  // Assert the basic page controls are present within the page
  await expect(page.getByLabel(/page controls/i)).toBeVisible();

  await expect(
    page.getByLabel(/page controls/i).filter({ hasText: "1" }),
  ).toBeVisible();

  await expect(page.getByRole("button", { name: "►" })).toBeVisible();
}

test.describe("testing the page controls", () => {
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

    // Navigate to the GPU list page
    await page.goto("/gpus");

    // Confirm the page controls are being rendered
    await assertPaginationControls(page);
  });

  test.describe("the URL params", () => {
    test("an invalid page number on the URL params should be changed to 1", async ({
      page,
    }) => {
      // Navigate to an invalid page number
      await page.goto("/gpus?page=999");

      // Assert the first page is the one currently selected
      await expect(
        page.getByLabel(/page controls/i).filter({ hasText: "1" }),
      ).toBeVisible();

      // Confirm the first page is the on currently being displayed
      await expect(
        page.getByRole("link", {
          name: `${sampleData[0].manufacturer} ${sampleData[0].gpuline} ${sampleData[0].model}`,
        }),
      ).toBeVisible();
    });

    test("choosing another page should update the URL params", async ({
      page,
    }) => {
      // Navigate to the second page
      await page.getByRole("button", { name: "2" }).click();

      // Assert the current selected page is present within the URL params
      await expect(page).toHaveURL((url) => {
        const params = url.searchParams;
        return params.has("page") && params.get("page") === "2";
      });
    });
  });

  test.describe("the page control buttons", () => {
    test("the next page button works", async ({ page }) => {
      // Assert a card from the second page is not currently visible
      await expect(
        page.getByRole("link", {
          name: `${sampleData[8].manufacturer} ${sampleData[8].gpuline} ${sampleData[8].model}`,
        }),
      ).not.toBeVisible();

      // Navigate to the second page
      await page.getByRole("button", { name: "►" }).click();

      // Assert the second page card is now visible
      await expect(
        page.getByRole("link", {
          name: `${sampleData[8].manufacturer} ${sampleData[8].gpuline} ${sampleData[8].model}`,
        }),
      ).toBeVisible();
    });

    test("the previous page button should be disabled when on the first page", async ({
      page,
    }) => {
      // Confirm it is currently on the first page
      await expect(
        page.getByRole("link", {
          name: `${sampleData[0].manufacturer} ${sampleData[0].gpuline} ${sampleData[0].model}`,
        }),
      ).toBeVisible();

      // Assert the previous page button is disabled and only the next one is active
      await expect(page.getByRole("button", { name: "◄" })).not.toBeVisible();
      await expect(page.getByRole("button", { name: "►" })).toBeVisible();
    });

    test("the next page button should be disabled when on the last page", async ({
      page,
    }) => {
      const lastEntry = sampleData[sampleData.length - 1];
      const lastPage = Math.ceil(sampleData.length / 8);

      // Navigate to the last page
      await page.goto(`/gpus?page=${String(lastPage)}`);

      // Confirm it is currently on the last page
      await expect(
        page.getByRole("link", {
          name: `${lastEntry.manufacturer} ${lastEntry.gpuline} ${lastEntry.model}`,
        }),
      ).toBeVisible();

      // Assert the next page button is disabled and only the previous one is active
      await expect(page.getByRole("button", { name: "►" })).not.toBeVisible();
      await expect(page.getByRole("button", { name: "◄" })).toBeVisible();
    });

    test("both the previous and next page buttons should be disabled when there is only 1 page", async ({
      page,
    }) => {
      await page.goto("/gpus?query=3060");

      // Confirm the search term is present within the search bar input field
      await expect(
        page.getByRole("searchbox", { name: "Search bar", exact: true }),
      ).toHaveValue("3060");

      // Assert there is only one page available
      await expect(page.getByRole("button", { name: "2" })).not.toBeVisible();
      await expect(
        page.getByLabel(/page controls/i).filter({ hasText: "1" }),
      ).toBeVisible();

      // Assert both buttons have been disabled
      await expect(page.getByRole("button", { name: "►" })).not.toBeVisible();
      await expect(page.getByRole("button", { name: "◄" })).not.toBeVisible();
    });
  });

  test.describe("the pagination functionality", () => {
    test("changing the amount of graphics cards per page should affect the total number of pages", async ({
      page,
    }) => {
      const limit = 3;

      // Calculate the amount of pages with the modified limit value
      const newNumberOfPages = Math.ceil(sampleData.length / limit);

      // Enter a new limit value
      await page.goto(`/gpus?limit=${String(limit)}`);

      // Assert the selector has the correct selected value
      await expect(page.getByLabel(/limit selector/i)).toHaveValue(
        String(limit),
      );

      // Assert the last page number has changed
      await expect(
        page.getByRole("button", { name: String(newNumberOfPages) }),
      ).toBeVisible();
    });

    test("the amount of search results should affect the total number of pages", async ({
      page,
    }) => {
      const searchTerm = "nvidia";

      // Filter the original list based on the search term
      const searchResults = sampleData.filter((g) => {
        return `${g.manufacturer} ${g.gpuline} ${g.model}`
          .toLowerCase()
          .includes(searchTerm);
      });

      // Calculate the number of pages based on the amount of search results
      const newNumberOfPages = Math.ceil(searchResults.length / 8);

      // Insert the search query into the URL params
      await page.goto(`/gpus?query=${searchTerm}`);

      // Confirm the search term is present within the search bar input field
      await expect(
        page.getByRole("searchbox", { name: "Search bar", exact: true }),
      ).toHaveValue(searchTerm);

      // Assert the amount of pages has changed
      await expect(
        page
          .getByLabel(/page controls/i)
          .filter({ hasText: String(newNumberOfPages) }),
      ).toBeVisible();
    });

    test("the page controls should not be visible when there are no Graphics cards available", async ({
      page,
      request,
    }) => {
      // Remove all cards from the database before running the tests
      const resetResponse = await request.post("/api/tests/reset");
      expect(resetResponse.ok()).toBeTruthy();

      // Refresh the GPU list page
      await page.goto("/gpus");

      // Assert a no graphics cards are available message is present within the page
      await expect(
        page.getByRole("heading", { name: /no graphics cards are available/i }),
      ).toBeVisible();

      // Assert the page controls are not present within the page
      await expect(page.getByLabel(/page controls/i)).not.toBeVisible();
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
