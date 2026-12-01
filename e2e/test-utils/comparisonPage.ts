import { expect } from "@playwright/test";

// TypeScript types
import type { NewGpu } from "@/types/gpu";
import type { Page } from "@playwright/test";

// Select both cards for comparison and click on the Confirm button
export async function selectCardsForComparison(page: Page, firstGpu: NewGpu, secondGpu: NewGpu) {
  // Open the first card selector
  await page.locator("label").filter({ hasText: /first card:/i }).getByLabel("Open popup").click();

  // Select the first card
  await (page.getByRole("option", { name: `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}` })).click();

  // Open the second card selector
  await page.locator("label").filter({ hasText: /second card:/i }).getByLabel("Open popup").click();

  // Select the second card
  await (page.getByRole("option", { name: `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}` })).click();

  // Click on the confirm button
  await page.getByRole("form", { name: "Cards comparison selection" })
      .getByRole("button", { name: /confirm/i })
      .click();
}

// Assert a comparison row has the correct data on it
export async function assertComparisonRow(page: Page, label: string, firstValue: string, secondValue: string) {
  // Find the correct comparison row
  const row = page
    .getByLabel("Comparison row")
    .filter({
      has: page.getByText(label, { exact: true }),
    });

  const fields = row.getByLabel("Comparison data field");

  await expect(fields.nth(0)).toHaveText(firstValue);
  await expect(fields.nth(1)).toHaveText(secondValue);
}

// Assert the percentage difference between the two values is correct
export async function assertPercentageDifference(page: Page, label: string, difference: string) {
  // Find the correct comparison row
  const row = page
    .getByLabel("Comparison row")
    .filter({
      has: page.getByText(label, { exact: true }),
    });

  await expect(row.getByLabel("Comparison row percentage")).toHaveText(difference);
}
