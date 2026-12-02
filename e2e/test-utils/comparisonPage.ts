import { expect } from "@playwright/test";

// Utils
import getRawPerformance from "@/utils/getRawPerformance";
import getPercentage from "@/utils/getPercentage";

// TypeScript types
import type { NewGpu } from "@/types/gpu";
import type { Page } from "@playwright/test";

// Select both cards for the comparison and click on the Confirm button
export async function selectCardsForComparison(
  page: Page,
  firstGpu: NewGpu,
  secondGpu: NewGpu,
) {
  // Open the first card selector
  await page
    .locator("label")
    .filter({ hasText: /first card:/i })
    .getByLabel("Open popup")
    .click();

  // Select the first card
  await page
    .getByRole("option", {
      name: `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
    })
    .click();

  // Open the second card selector
  await page
    .locator("label")
    .filter({ hasText: /second card:/i })
    .getByLabel("Open popup")
    .click();

  // Select the second card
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
}

// Assert a comparison row has the correct data on it
export async function assertComparisonRow(
  page: Page,
  label: string,
  firstValue: string,
  secondValue: string,
) {
  // Find the correct comparison row
  const row = page.getByLabel("Comparison row").filter({
    has: page.getByText(label, { exact: true }),
  });

  const fields = row.getByLabel("Comparison data field");

  // Assert both fields have the correct data on it
  await expect(fields.nth(0)).toHaveText(firstValue);
  await expect(fields.nth(1)).toHaveText(secondValue);
}

// Assert the percentage difference between the two values is correct
export async function assertPercentageDifference(
  page: Page,
  label: string,
  difference: string,
) {
  // Find the correct comparison row
  const row = page.getByLabel("Comparison row").filter({
    has: page.getByText(label, { exact: true }),
  });

  // Assert the difference value is correct
  await expect(row.getByLabel("Comparison row percentage")).toHaveText(
    difference,
  );
}

// Assert that all of the percentage differences are correct
export async function assertAllPercentageDifferences(
  page: Page,
  firstGpu: NewGpu,
  secondGpu: NewGpu,
) {
  // Calculate the percentage differences for the cards comparison
  // Specifications
  const coresDifference = getPercentage(firstGpu.cores, secondGpu.cores);
  const tmusDifference = getPercentage(firstGpu.tmus, secondGpu.tmus);
  const ropsDifference = getPercentage(firstGpu.rops, secondGpu.rops);
  const vramDifference = getPercentage(firstGpu.vram, secondGpu.vram);
  const busDifference = getPercentage(firstGpu.bus, secondGpu.bus);

  // Clock speeds
  const baseClockDifference = getPercentage(
    firstGpu.baseclock,
    secondGpu.baseclock,
  );
  const boostClockDifference = getPercentage(
    firstGpu.boostclock,
    secondGpu.boostclock,
  );
  const memClockDifference = getPercentage(
    firstGpu.memclock,
    secondGpu.memclock,
  );

  // Theoretical performance
  const firstCardPerformance = getRawPerformance(firstGpu);
  const secondCardPerformance = getRawPerformance(secondGpu);

  const fp32Difference = getPercentage(
    firstCardPerformance[0],
    secondCardPerformance[0],
  );
  const textureRateDifference = getPercentage(
    firstCardPerformance[1],
    secondCardPerformance[1],
  );
  const pixelRateDifference = getPercentage(
    firstCardPerformance[2],
    secondCardPerformance[2],
  );
  const bandwidthDifference = getPercentage(
    firstCardPerformance[3],
    secondCardPerformance[3],
  );

  // Confirm each specification difference has the correct value on it
  await assertPercentageDifference(page, "Cores", coresDifference);
  await assertPercentageDifference(page, "TMUs", tmusDifference);
  await assertPercentageDifference(page, "ROPs", ropsDifference);
  await assertPercentageDifference(page, "VRAM", vramDifference);
  await assertPercentageDifference(page, "Bus Width", busDifference);

  // Confirm each clock speed difference has the correct value on it
  await assertPercentageDifference(page, "Base Clock", baseClockDifference);
  await assertPercentageDifference(page, "Boost Clock", boostClockDifference);
  await assertPercentageDifference(page, "Memory Clock", memClockDifference);

  // Confirm each theoretical performance field difference has the correct value on it
  await assertPercentageDifference(page, "FP32(float)", fp32Difference);
  await assertPercentageDifference(page, "Texture Rate", textureRateDifference);
  await assertPercentageDifference(page, "Pixel Rate", pixelRateDifference);
  await assertPercentageDifference(page, "Bandwidth", bandwidthDifference);
}

// Assert the Specifications percentage differences are correct
export async function assertSpecsPercentageDifferences(
  page: Page,
  firstGpu: NewGpu,
  secondGpu: NewGpu,
) {
  // Calculate the percentage differences for the specifications only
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
}

// Assert the Clock Speeds percentage differences are correct
export async function assertClocksPercentageDifferences(
  page: Page,
  firstGpu: NewGpu,
  secondGpu: NewGpu,
) {
  // Calculate the percentage differences for the clock speeds only
  const baseClockDifference = getPercentage(
    firstGpu.baseclock,
    secondGpu.baseclock,
  );
  const boostClockDifference = getPercentage(
    firstGpu.boostclock,
    secondGpu.boostclock,
  );
  const memClockDifference = getPercentage(
    firstGpu.memclock,
    secondGpu.memclock,
  );

  // Confirm each clock speed difference has the correct value on it
  await assertPercentageDifference(page, "Base Clock", baseClockDifference);
  await assertPercentageDifference(page, "Boost Clock", boostClockDifference);
  await assertPercentageDifference(page, "Memory Clock", memClockDifference);
}

// Assert the Theoretical Performance percentage differences are correct
export async function assertPerformancePercentageDifferences(
  page: Page,
  firstGpu: NewGpu,
  secondGpu: NewGpu,
) {
  // Calculate the percentage differences for the theoretical performance only
  const firstCardPerformance = getRawPerformance(firstGpu);
  const secondCardPerformance = getRawPerformance(secondGpu);

  const fp32Difference = getPercentage(
    firstCardPerformance[0],
    secondCardPerformance[0],
  );
  const textureRateDifference = getPercentage(
    firstCardPerformance[1],
    secondCardPerformance[1],
  );
  const pixelRateDifference = getPercentage(
    firstCardPerformance[2],
    secondCardPerformance[2],
  );
  const bandwidthDifference = getPercentage(
    firstCardPerformance[3],
    secondCardPerformance[3],
  );

  // Confirm each theoretical performance field difference has the correct value on it
  await assertPercentageDifference(page, "FP32(float)", fp32Difference);
  await assertPercentageDifference(page, "Texture Rate", textureRateDifference);
  await assertPercentageDifference(page, "Pixel Rate", pixelRateDifference);
  await assertPercentageDifference(page, "Bandwidth", bandwidthDifference);
}

export async function overrideClockSpeedValues(
  page: Page,
  firstBoostClockOverride?: string,
  firstMemClockOverride?: string,
  secondBoostClockOverride?: string,
  secondMemClockOverride?: string,
) {
  // Override the first card boost clock speed
  if (firstBoostClockOverride) {
    await page
      .getByRole("form", { name: "Comparison table" })
      .locator("input[name='f-boostclock']")
      .fill(firstBoostClockOverride);
  }

  // Override the first card memory clock speed
  if (firstMemClockOverride) {
    await page
      .getByRole("form", { name: "Comparison table" })
      .locator("input[name='f-memclock']")
      .fill(firstMemClockOverride);
  }

  // Override the second card boost clock speed
  if (secondBoostClockOverride) {
    await page
      .getByRole("form", { name: "Comparison table" })
      .locator("input[name='s-boostclock']")
      .fill(secondBoostClockOverride);
  }

  // Override the second card memory clock speed
  if (secondMemClockOverride) {
    await page
      .getByRole("form", { name: "Comparison table" })
      .locator("input[name='s-memclock']")
      .fill(secondMemClockOverride);
  }
}
