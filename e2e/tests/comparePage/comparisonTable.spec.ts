import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Utils
import formatVramAmount from "@/utils/formatVramAmount";
import calculatePerformance from "@/utils/calculatePerformance";
import getRawPerformance from "@/utils/getRawPerformance";
import getPercentage from "@/utils/getPercentage";

// Helper functions
import { selectCardsForComparison, assertComparisonRow, assertPercentageDifference } from "../../test-utils/comparisonPage";

// Tests
test.describe("the comparison table", () => {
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
    // Navigate to the Comparison page
    await page.goto("/gpus/compare");

    // Confirm the current page is the correct one
    await expect(page).toHaveTitle(/compare specs and performance | gpu manager/i);
    await expect(page.getByText(/first card/i)).toBeVisible();
    await expect(page.getByText(/second card/i)).toBeVisible();
  });

  test.describe("the comparison data", () => {
    test("the correct data should be present within the comparison rows", async ({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(page.getByText(/loading comparison, please wait/i)).not.toBeVisible();

      // Assert each one of the rows are correct
      // Specifications section
      await assertComparisonRow(page, "Cores", String(firstGpu.cores), String(secondGpu.cores));
      await assertComparisonRow(page, "TMUs", String(firstGpu.tmus), String(secondGpu.tmus));
      await assertComparisonRow(page, "ROPs", String(firstGpu.rops), String(secondGpu.rops));
      await assertComparisonRow(page, "VRAM",
        String(`${formatVramAmount(firstGpu)} ${firstGpu.memtype}`),
        String(`${formatVramAmount(secondGpu)} ${secondGpu.memtype}`)
      );
      await assertComparisonRow(page, "Bus Width", `${firstGpu.bus} bit`, `${secondGpu.bus} bit`);

      // Clock speeds section
      await assertComparisonRow(page, "Base Clock", `${firstGpu.baseclock} MHz`, `${secondGpu.baseclock} MHz`);
      await assertComparisonRow(page, "Boost Clock", `${firstGpu.boostclock} MHz`, `${secondGpu.boostclock} MHz`);
      await assertComparisonRow(page, "Memory Clock", `${firstGpu.memclock} Gbps effective`, `${secondGpu.memclock} Gbps effective`);
    });

    test("the theoretical performance for each card should be correct", async ({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Calculate the performance for each card
      const firstCardPerformance = calculatePerformance(firstGpu);
      const secondCardPerformance = calculatePerformance(secondGpu);

      // Select both cards for comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(page.getByText(/loading comparison, please wait/i)).not.toBeVisible();

      // Assert the theoretical performance rows have the correct data on them
      await assertComparisonRow(page, "FP32(float)", firstCardPerformance[0], secondCardPerformance[0]);
      await assertComparisonRow(page, "Texture Rate", firstCardPerformance[1], secondCardPerformance[1]);
      await assertComparisonRow(page, "Pixel Rate", firstCardPerformance[2], secondCardPerformance[2]);
      await assertComparisonRow(page, "Bandwidth", firstCardPerformance[3], secondCardPerformance[3]);
    });
  });

  test.describe("the percentage difference", () => {
    test("the difference between specifications should be correctly displayed", async({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(page.getByText(/loading comparison, please wait/i)).not.toBeVisible();

      // Calculate the percentage differences
      const coresDifference = getPercentage(firstGpu.cores, secondGpu.cores);
      const tmusDifference = getPercentage(firstGpu.tmus, secondGpu.tmus);
      const ropsDifference = getPercentage(firstGpu.rops, secondGpu.rops);
      const vramDifference = getPercentage(firstGpu.vram, secondGpu.vram);
      const busDifference = getPercentage(firstGpu.bus, secondGpu.bus);

      // Confirm each specification difference has the correct value on it
      await assertPercentageDifference(page, "Cores", coresDifference);
      await assertPercentageDifference(page, "TMUs", tmusDifference);
      await assertPercentageDifference(page, "ROPs", ropsDifference);
      await assertPercentageDifference(page, "VRAM", vramDifference);
      await assertPercentageDifference(page, "Bus Width", busDifference);
    });

    test("the difference between clock speeds should be correctly displayed", async({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(page.getByText(/loading comparison, please wait/i)).not.toBeVisible();

      // Calculate the percentage differences
      const baseClockDifference = getPercentage(firstGpu.baseclock, secondGpu.baseclock);
      const boostClockDifference = getPercentage(firstGpu.boostclock, secondGpu.boostclock);
      const memClockDifference = getPercentage(firstGpu.memclock, secondGpu.memclock);

      // Confirm each clock speed difference has the correct value on it
      await assertPercentageDifference(page, "Base Clock", baseClockDifference);
      await assertPercentageDifference(page, "Boost Clock", boostClockDifference);
      await assertPercentageDifference(page, "Memory Clock", memClockDifference);
    });

    test("the difference between the theoretical performance fields should be correctly displayed", async({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];

      // Select both cards for comparison
      await selectCardsForComparison(page, firstGpu, secondGpu);

      // Wait for the comparison to finish loading
      await expect(page.getByText(/loading comparison, please wait/i)).not.toBeVisible();

      // Calculate the performance for each card
      const firstCardPerformance = getRawPerformance(firstGpu);
      const secondCardPerformance = getRawPerformance(secondGpu);

      // Calculate the percentage differences
      const fp32Difference = getPercentage(firstCardPerformance[0], secondCardPerformance[0]);
      const textureRateDifference = getPercentage(firstCardPerformance[1], secondCardPerformance[1]);
      const pixelRateDifference = getPercentage(firstCardPerformance[2], secondCardPerformance[2]);
      const bandwidthDifference = getPercentage(firstCardPerformance[3], secondCardPerformance[3]);

      // Confirm each clock speed difference has the correct value on it
      await assertPercentageDifference(page, "FP32(float)", fp32Difference);
      await assertPercentageDifference(page, "Texture Rate", textureRateDifference);
      await assertPercentageDifference(page, "Pixel Rate", pixelRateDifference);
      await assertPercentageDifference(page, "Bandwidth", bandwidthDifference);
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
