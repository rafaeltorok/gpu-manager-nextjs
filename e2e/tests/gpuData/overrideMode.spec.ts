import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Utils
import calculatePerformance from "@/utils/calculatePerformance";

// Helper functions
import { assertDataRow } from "../../test-utils/assertDataTable";
import { navigateToGpuPage } from "../../test-utils/navigateToGpuPage";
import editInputField from "@/e2e/test-utils/editInputField";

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

  test("should render input fields during the override mode", async ({
    page,
  }) => {
    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Assert there is no input field for the Base clock row
    await expect(
      page.getByRole("spinbutton", { name: "Base Clock" }),
    ).not.toBeVisible();

    // Assert there is an input field for the Boost clock row
    await expect(
      page.getByRole("spinbutton", { name: "Boost Clock" }),
    ).toBeVisible();

    // Assert there is an input field for the Memory clock row
    await expect(
      page.getByRole("spinbutton", { name: "Memory Clock" }),
    ).toBeVisible();
  });

  test("modifying the clock speeds should reflect on the theoretical performance value", async ({
    page,
  }) => {
    const gpu = sampleData[0];
    const coreOverclock = 1965;
    const memOverclock = 16;

    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editInputField(page, "Boost Clock", String(coreOverclock));

    // Modify the Memory clock value
    await editInputField(page, "Memory Clock", String(memOverclock));

    // Confirm the changes
    await page.getByRole("button", { name: /confirm/i }).click();

    // Calculate the new performance with the modified values
    const newPerformance = calculatePerformance({
      ...gpu,
      id: "1",
      gpuline: "",
      boostclock: coreOverclock,
      memclock: memOverclock,
    });

    // Assert the theoretical performance fields have been updated
    await assertDataRow(page, "FP32(float)", newPerformance[0]);
    await assertDataRow(page, "Texture Rate", newPerformance[1]);
    await assertDataRow(page, "Pixel Rate", newPerformance[2]);
    await assertDataRow(page, "Bandwidth", newPerformance[3]);
  });

  test("inserting an invalid value should display the performance results as N/A", async ({
    page,
  }) => {
    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editInputField(page, "Boost Clock", "0");

    // Modify the Memory clock value
    await editInputField(page, "Memory Clock", "0");

    // Confirm the changes
    await page.getByRole("button", { name: /confirm/i }).click();

    // Assert N/A is displayed on the performance fields
    await assertDataRow(page, "FP32(float)", "N/A");
    await assertDataRow(page, "Texture Rate", "N/A");
    await assertDataRow(page, "Pixel Rate", "N/A");
    await assertDataRow(page, "Bandwidth", "N/A");
  });

  test("the Reset button should return both clock speeds to their original values", async ({
    page,
  }) => {
    const gpu = sampleData[0];
    const coreOverclock = 1965;
    const memOverclock = 16;

    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editInputField(page, "Boost Clock", String(coreOverclock));

    // Modify the Memory clock value
    await editInputField(page, "Memory Clock", String(memOverclock));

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

  test("the Override mode should not modify the database data", async ({
    page,
  }) => {
    const gpu = sampleData[0];
    const coreOverclock = 1965;
    const memOverclock = 16;

    // Activate the Override mode
    await page.getByRole("button", { name: /override clock/i }).click();

    // Modify the Boost clock value
    await editInputField(page, "Boost Clock", String(coreOverclock));

    // Modify the Memory clock value
    await editInputField(page, "Memory Clock", String(memOverclock));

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

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
