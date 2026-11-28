import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";
import type { Page } from "@playwright/test";

// Utils
import calculatePerformance from "@/utils/calculatePerformance";

// Helper functions
import { assertDataRow } from "../../test-utils/assertDataTable";
import { navigateToGpuPage } from "../../test-utils/navigateToGpuPage";

// Helper functions
async function editClockField(page: Page, field: string, value: number) {
  // Get all of the table's rows
  const dataRows = page.locator("[aria-label='Data table row']");

  // Get the clock speed row to be edited
  const currentRow = dataRows.filter({
    has: page
      .locator("div[aria-label='Data table row label']")
      .getByText(field, { exact: true }),
  });

  // Modify the clock clock value
  await currentRow.getByRole("spinbutton", { name: field }).clear();
  await currentRow.getByRole("spinbutton", { name: field }).fill(String(value));
}

// Tests
test.describe("testing the override mode", () => {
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
    // Navigate to a card page
    const gpu = sampleData[0];
    await navigateToGpuPage(page, gpu);
  });

  test("should render input fields during the override mode", async ({ page }) => {
    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Get all of the table's rows
    const dataRows = page.locator("[aria-label='Data table row']");

    // Get the Base Clock row
    let currentRow = dataRows.filter({
      has: page
        .locator("div[aria-label='Data table row label']")
        .getByText("Base Clock", { exact: true }),
    });

    // Assert there is no input field for the Base clock row
    expect(currentRow.getByRole("spinbutton", { name: "Base Clock" })).not.toBeVisible();

    // Get the Boost clock row
    currentRow = dataRows.filter({
      has: page
        .locator("div[aria-label='Data table row label']")
        .getByText("Boost Clock", { exact: true }),
    });

    // Assert there is an input field for the Boost clock row
    expect(currentRow.getByRole("spinbutton", { name: "Boost Clock" })).toBeVisible();

    // Get the Memory clock row
    currentRow = dataRows.filter({
      has: page
        .locator("div[aria-label='Data table row label']")
        .getByText("Memory Clock", { exact: true }),
    });

    // Assert there is an input field for the Memory clock row
    expect(currentRow.getByRole("spinbutton", { name: "Memory Clock" })).toBeVisible();
  });

  test("modifying the clock speeds should reflect on the theoretical performance value", async ({ page }) => {
    const gpu = sampleData[0];
    const coreOverclock = 1965;
    const memOverclock = 16;

    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editClockField(page, "Boost Clock", coreOverclock);

    // Modify the Memory clock value
    await editClockField(page, "Memory Clock", memOverclock);

    // Confirm the changes
    await page.getByRole("button", { name: /confirm/i }).click();

    // Calculate the new performance with the modified values
    const newPerformance = calculatePerformance({
      ...gpu, id: "1", gpuline: "", boostclock: coreOverclock, memclock: memOverclock
    });

    // Assert the theoretical performance fields have been updated
    await assertDataRow(page, "FP32(float)", newPerformance[0]);
    await assertDataRow(page, "Texture Rate", newPerformance[1]);
    await assertDataRow(page, "Pixel Rate", newPerformance[2]);
    await assertDataRow(page, "Bandwidth", newPerformance[3]);
  });

  test("inserting an invalid value should display the performance results as N/A", async ({ page }) => {
    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editClockField(page, "Boost Clock", 0);

    // Modify the Memory clock value
    await editClockField(page, "Memory Clock", 0);

    // Confirm the changes
    await page.getByRole("button", { name: /confirm/i }).click();

    // Assert N/A is displayed on the performance fields
    await assertDataRow(page, "FP32(float)", "N/A");
    await assertDataRow(page, "Texture Rate", "N/A");
    await assertDataRow(page, "Pixel Rate", "N/A");
    await assertDataRow(page, "Bandwidth", "N/A");
  });

  test("the Reset button should return both clock speeds to their original values", async ({ page }) => {
    const gpu = sampleData[0];
    const coreOverclock = 1965;
    const memOverclock = 16;

    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editClockField(page, "Boost Clock", coreOverclock);

    // Modify the Memory clock value
    await editClockField(page, "Memory Clock", memOverclock);

    // Confirm the changes
    await page.getByRole("button", { name: /confirm/i }).click();

    // Assert both clock speeds have been updated
    await assertDataRow(page, "Boost Clock", `${coreOverclock} MHz`);
    await assertDataRow(page, "Memory Clock", `${memOverclock} Gbps effective`);

    // Click on the Reset button
    await page.getByRole("button", { name: /override clock/i }).click();
    await page.getByRole("button", { name: /reset/i }).click();

    // Assert both clock speeds have been reset to their original values
    await assertDataRow(page, "Boost Clock", `${gpu.boostclock} MHz`);
    await assertDataRow(page, "Memory Clock", `${gpu.memclock} Gbps effective`);
  });

  test("the Override mode should not modify the database data", async ({ page }) => {
    const gpu = sampleData[0];
    const coreOverclock = 1965;
    const memOverclock = 16;

    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editClockField(page, "Boost Clock", coreOverclock);

    // Modify the Memory clock value
    await editClockField(page, "Memory Clock", memOverclock);

    // Confirm the changes
    await page.getByRole("button", { name: /confirm/i }).click();

    // Assert both clock speeds have been updated
    await assertDataRow(page, "Boost Clock", `${coreOverclock} MHz`);
    await assertDataRow(page, "Memory Clock", `${memOverclock} Gbps effective`);

    // Reload the page
    await navigateToGpuPage(page, gpu);

    // Assert the original database data has not been modified
    await assertDataRow(page, "Boost Clock", `${gpu.boostclock} MHz`);
    await assertDataRow(page, "Memory Clock", `${gpu.memclock} Gbps effective`);
  });
});
