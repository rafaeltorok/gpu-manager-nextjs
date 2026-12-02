import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Utils
import formatVramAmount from "@/utils/formatVramAmount";
import calculatePerformance from "@/utils/calculatePerformance";

// Helper functions
import {
  selectCardsForComparison,
  assertComparisonRow,
  assertPercentageDifference,
  assertAllPercentageDifferences,
  assertSpecsPercentageDifferences,
  assertClocksPercentageDifferences,
  assertPerformancePercentageDifferences,
} from "../../test-utils/comparisonPage";

// Tests
test.describe("the comparison table", () => {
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

  test.describe("the comparison data", () => {
    test("the correct data should be present within the comparison rows", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert each one of the rows are correct
      // Specifications section
      await assertComparisonRow(
        page,
        "Cores",
        String(firstGpu.cores),
        String(secondGpu.cores),
      );
      await assertComparisonRow(
        page,
        "TMUs",
        String(firstGpu.tmus),
        String(secondGpu.tmus),
      );
      await assertComparisonRow(
        page,
        "ROPs",
        String(firstGpu.rops),
        String(secondGpu.rops),
      );
      await assertComparisonRow(
        page,
        "VRAM",
        String(`${formatVramAmount(firstGpu)} ${firstGpu.memtype}`),
        String(`${formatVramAmount(secondGpu)} ${secondGpu.memtype}`),
      );
      await assertComparisonRow(
        page,
        "Bus Width",
        `${firstGpu.bus} bit`,
        `${secondGpu.bus} bit`,
      );

      // Clock speeds section
      await assertComparisonRow(
        page,
        "Base Clock",
        `${firstGpu.baseclock} MHz`,
        `${secondGpu.baseclock} MHz`,
      );
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstGpu.boostclock} MHz`,
        `${secondGpu.boostclock} MHz`,
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstGpu.memclock} Gbps effective`,
        `${secondGpu.memclock} Gbps effective`,
      );
    });

    test("the theoretical performance for each card should be correct", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Calculate the performance for each card
      const firstCardPerformance = calculatePerformance(firstGpu);
      const secondCardPerformance = calculatePerformance(secondGpu);

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert the theoretical performance rows have the correct data on them
      await assertComparisonRow(
        page,
        "FP32(float)",
        firstCardPerformance[0],
        secondCardPerformance[0],
      );
      await assertComparisonRow(
        page,
        "Texture Rate",
        firstCardPerformance[1],
        secondCardPerformance[1],
      );
      await assertComparisonRow(
        page,
        "Pixel Rate",
        firstCardPerformance[2],
        secondCardPerformance[2],
      );
      await assertComparisonRow(
        page,
        "Bandwidth",
        firstCardPerformance[3],
        secondCardPerformance[3],
      );
    });
  });

  test.describe("the percentage difference", () => {
    test("the difference between specifications should be correctly displayed", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert the specifications differences are correct
      await assertSpecsPercentageDifferences(page, firstGpu, secondGpu);
    });

    test("the difference between clock speeds should be correctly displayed", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert the clock speeds differences are correct
      await assertClocksPercentageDifferences(page, firstGpu, secondGpu);
    });

    test("the difference between the theoretical performance fields should be correctly displayed", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert the theoretical performance differences are correct
      await assertPerformancePercentageDifferences(page, firstGpu, secondGpu);
    });

    test("swapping the cards positions should also affect the percentage differences values", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for the comparison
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

      // Assert all of the percentage differences are correct for the swapped cards
      await assertAllPercentageDifferences(page, secondGpu, firstGpu);
    });

    test("choosing the same card twice should display all of the percentage differences as 0%", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, firstGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert all of the percentage differences are set to 0%
      await assertAllPercentageDifferences(page, firstGpu, firstGpu);
    });

    test("choosing only one card should display all of the percentage differences as N/A", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];

      // Open the first card selector
      await page
        .locator("label")
        .filter({ hasText: /first card:/i })
        .getByLabel("Open popup")
        .click();

      // Select only the first card
      await page
        .getByRole("option", {
          name: `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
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

      // Assert all of the percentage differences are set to N/A
      await assertPercentageDifference(page, "Cores", "N/A");
      await assertPercentageDifference(page, "TMUs", "N/A");
      await assertPercentageDifference(page, "ROPs", "N/A");
      await assertPercentageDifference(page, "VRAM", "N/A");
      await assertPercentageDifference(page, "Bus Width", "N/A");

      await assertPercentageDifference(page, "Base Clock", "N/A");
      await assertPercentageDifference(page, "Boost Clock", "N/A");
      await assertPercentageDifference(page, "Memory Clock", "N/A");

      await assertPercentageDifference(page, "FP32(float)", "N/A");
      await assertPercentageDifference(page, "Texture Rate", "N/A");
      await assertPercentageDifference(page, "Pixel Rate", "N/A");
      await assertPercentageDifference(page, "Bandwidth", "N/A");
    });

    test("small percentage differences should be rounded to a single decimal case", async ({
      page,
    }) => {
      const firstGpu = sampleData[8];
      const secondGpu = sampleData[9];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert a small percentage difference is rounded to a single decimal case
      await assertPercentageDifference(page, "Texture Rate", "-0,2%");
    });

    test("percentage differences with more than 2 digits should be rounded to integer values", async ({
      page,
    }) => {
      const firstGpu = sampleData[8];
      const secondGpu = sampleData[9];

      // Select both cards for the comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(
        page.getByText(/loading comparison, please wait/i),
      ).not.toBeVisible();

      // Assert the percentage difference has been rounded to the nearest integer value
      await assertPercentageDifference(page, "Bandwidth", "+13%");
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
