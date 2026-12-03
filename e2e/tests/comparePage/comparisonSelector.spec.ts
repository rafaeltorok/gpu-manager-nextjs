import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";
import { generateSlug } from "@/utils/slug";

// Helper functions
import { selectCardsForComparison } from "../../test-utils/comparisonPage";

// Tests
test.describe("the comparison selector", () => {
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

  test("the card selector works", async ({ page }) => {
    const firstGpu = sampleData[0];
    const secondGpu = sampleData[1];

    // Select both cards for comparison
    await selectCardsForComparison(page, firstGpu, secondGpu);

    // Wait for the comparison to finish loading
    await expect(
      page.getByText(/loading comparison, please wait/i),
    ).not.toBeVisible();

    // Assert the correct cards have been selected
    await expect(
      page
        .locator("div[aria-label='Comparison title']")
        .filter({ hasText: firstGpu.model }),
    ).toBeVisible();

    await expect(
      page
        .locator("div[aria-label='Comparison title']")
        .filter({ hasText: secondGpu.model }),
    ).toBeVisible();
  });

  test("the card selector can be filtered by a search term", async ({
    page,
  }) => {
    // Enter a search term on the first card selector
    await page
      .locator("label")
      .filter({ hasText: /first card:/i })
      .fill("radeon");

    // Confirm the available cards have been filtered based on the search term provided
    const options = await page.locator("option").all();

    for (const option of options) {
      await expect(option).toHaveText(/radeon/i);
    }
  });

  test("entering a search term and clicking on an option, should selected it for the comparison", async ({
    page,
  }) => {
    const firstGpu = sampleData[0];
    const secondGpu = sampleData[1];

    // Enter a search term on the first card selector
    await page
      .locator("label")
      .filter({ hasText: /first card:/i })
      .fill(firstGpu.model);

    // Select the option
    await page
      .getByRole("option", {
        name: `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
      })
      .click();

    // Enter a search term on the second card selector
    await page
      .locator("label")
      .filter({ hasText: /second card:/i })
      .fill(secondGpu.model);

    // Select the option
    await page
      .getByRole("option", {
        name: `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
      })
      .click();

    // Click on the confirm button
    await page
      .getByRole("form", { name: "Cards comparison selection" })
      .getByRole("button", { name: /confirm/i })
      .click();

    // Wait for the comparison to finish loading
    await expect(
      page.getByText(/loading comparison, please wait/i),
    ).not.toBeVisible();

    // Assert the correct cards have been selected
    await expect(
      page
        .locator("div[aria-label='Comparison title']")
        .filter({ hasText: firstGpu.model }),
    ).toBeVisible();

    await expect(
      page
        .locator("div[aria-label='Comparison title']")
        .filter({ hasText: secondGpu.model }),
    ).toBeVisible();
  });

  test("when no results have been found, it should display a proper message", async ({
    page,
  }) => {
    // Enter a search term on the first card selector
    await page
      .locator("label")
      .filter({ hasText: /first card:/i })
      .fill("unavailable");

    // Confirm there are no options being displayed
    await expect(page.getByRole("option")).toHaveCount(0);

    // Assert a proper message is displayed
    await expect(page.getByText(/no graphics cards were found/i)).toBeVisible();
  });

  test("the selected cards should be present within the URL params", async ({
    page,
  }) => {
    const firstGpu = sampleData[0];
    const secondGpu = sampleData[1];
    const firstSlug = generateSlug(
      `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
    );
    const secondSlug = generateSlug(
      `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
    );

    // Select the cards for the comparison
    await selectCardsForComparison(page, firstGpu, secondGpu);

    // Wait for the comparison to finish loading
    await expect(
      page.getByText(/loading comparison, please wait/i),
    ).not.toBeVisible();

    // Assert both slug values are present within the url params
    await expect(page).toHaveURL((url) => {
      const params = url.searchParams;
      return (
        url.pathname === "/gpus/compare" &&
        params.get("first") === firstSlug &&
        params.get("second") === secondSlug
      );
    });
  });

  test("entering the slug values within the URL params, should automatically selected the cards for comparison", async ({
    page,
  }) => {
    const firstGpu = sampleData[0];
    const secondGpu = sampleData[1];
    const firstSlug = generateSlug(
      `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
    );
    const secondSlug = generateSlug(
      `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
    );

    // Enter the slug values within the URL params
    await page.goto(`/gpus/compare?first=${firstSlug}&second=${secondSlug}`);

    // Assert the correct cards have been selected within each respective selector
    await expect(
      page.locator("label").filter({ hasText: /first card:/i }),
    ).toHaveValue(
      `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
    );

    await expect(
      page.locator("label").filter({ hasText: /second card:/i }),
    ).toHaveValue(
      `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
    );

    // Assert the correct cards have been selected for the comparison table
    await expect(
      page
        .locator("div[aria-label='Comparison title']")
        .filter({ hasText: firstGpu.model }),
    ).toBeVisible();

    await expect(
      page
        .locator("div[aria-label='Comparison title']")
        .filter({ hasText: secondGpu.model }),
    ).toBeVisible();
  });

  test("the Swap button should invert the order of the cards being compared", async ({
    page,
  }) => {
    const firstGpu = sampleData[0];
    const secondGpu = sampleData[1];
    const firstSlug = generateSlug(
      `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
    );
    const secondSlug = generateSlug(
      `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
    );

    // Select the cards for the comparison
    await selectCardsForComparison(page, firstGpu, secondGpu);

    // Wait for the comparison to finish loading
    await expect(
      page.getByText(/loading comparison, please wait/i),
    ).not.toBeVisible();

    // Click on the Swap button
    await page
      .getByRole("form", { name: "Cards comparison selection" })
      .getByRole("button", { name: /swap/i })
      .click();

    // Wait for the comparison to finish loading
    await expect(
      page.getByText(/loading comparison, please wait/i),
    ).not.toBeVisible();

    // Assert the order for the selected cards has been changed
    await expect(
      page.locator("label").filter({ hasText: /first card:/i }),
    ).toHaveValue(
      `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
    );

    await expect(
      page.locator("label").filter({ hasText: /second card:/i }),
    ).toHaveValue(
      `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
    );

    // Assert the order of the URL params have also been changed
    await expect(page).toHaveURL((url) => {
      const params = url.searchParams;
      return (
        url.pathname === "/gpus/compare" &&
        params.get("first") === secondSlug &&
        params.get("second") === firstSlug
      );
    });
  });

  // Must be ran at last, since it clears the database data
  test("when no graphics cards are available, it should display a proper message", async ({
    page,
    request,
  }) => {
    // Clear the database before running the test
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();

    // Reload the page to prevent stale data
    await page.goto("/gpus/compare");

    // Enter a search term on the first card selector
    await page
      .locator("label")
      .filter({ hasText: /first card:/i })
      .getByLabel("Open popup")
      .click();

    // Confirm there are no options being displayed
    await expect(page.getByRole("option")).toHaveCount(0);

    // Assert a proper message is displayed
    await expect(page.getByText(/no graphics cards were found/i)).toBeVisible();
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
