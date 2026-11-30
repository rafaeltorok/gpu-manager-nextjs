import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";
import type { Page } from "@playwright/test";

// Utils
import calculatePerformance from "@/utils/calculatePerformance";

// Helper functions
import { assertDataRow } from "../../test-utils/assertDataTable";
import { navigateToGpuPage } from "../../test-utils/navigateToGpuPage";
import editInputField from "@/e2e/test-utils/editInputField";

// Confirm an input field is rendered on a certain row during the Edit mode
async function assertInputFieldPresent(page: Page, label: string) {
  await expect(page.getByRole("spinbutton", { name: label })).toBeVisible();
}

// Tests
test.describe("testing the edit mode", () => {
  test.beforeEach(async ({ page, request }) => {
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

    // Navigate to a card page
    const gpu = sampleData[0];
    await navigateToGpuPage(page, gpu);
  });

  test.describe("basic Edit mode functionality", () => {
    test("should render all input fields during the edit mode", async ({
      page,
    }) => {
      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Assert there is an input field for each of the cards' specifications
      await expect(page.locator("input[name='manufacturer']")).toBeVisible();
      await expect(page.locator("input[name='gpuline']")).toBeVisible();
      await expect(page.locator("input[name='model']")).toBeVisible();
      await assertInputFieldPresent(page, "Cores");
      await assertInputFieldPresent(page, "TMUs");
      await assertInputFieldPresent(page, "ROPs");
      await assertInputFieldPresent(page, "VRAM");
      await expect(page.locator("#memtype")).toBeVisible();
      await assertInputFieldPresent(page, "Bus Width");
      await assertInputFieldPresent(page, "Base Clock");
      await assertInputFieldPresent(page, "Boost Clock");
      await assertInputFieldPresent(page, "Memory Clock");
    });

    test("the Edit mode should update the database data", async ({ page }) => {
      const gpu = sampleData[0];
      const newCoresCount = 3840;

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", String(newCoresCount));

      // Save the changes and wait until edit mode exits before reloading
      await page.getByRole("button", { name: /save/i }).click();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();

      // Reload the current page to verify persistence
      await navigateToGpuPage(page, gpu);
      await assertDataRow(page, "Cores", String(newCoresCount));
    });

    test("the Cancel button should not save any changes", async ({ page }) => {
      const gpu = sampleData[0];
      const cores = 3840;

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", String(cores));

      // Cancel the changes
      await page.getByRole("button", { name: /cancel/i }).click();

      // Assert the Cores count has returned to its original value
      await assertDataRow(page, "Cores", String(gpu.cores));
    });
  });

  test.describe("valid data", () => {
    test("modifying the clock speeds should reflect on the theoretical performance value", async ({
      page,
    }) => {
      const gpu = sampleData[0];
      const newCoreClockSpeed = 1965;
      const newMemClockSpeed = 16;

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Boost clock value
      await editInputField(page, "Boost Clock", String(newCoreClockSpeed));

      // Modify the Memory clock value
      await editInputField(page, "Memory Clock", String(newMemClockSpeed));

      // Save the changes and wait until edit mode exits before reloading
      await page.getByRole("button", { name: /save/i }).click();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();

      // Reload the current page to verify persistence
      await navigateToGpuPage(page, gpu);

      // Calculate the new performance with the modified values
      const newPerformance = calculatePerformance({
        ...gpu,
        id: "1",
        gpuline: "",
        boostclock: newCoreClockSpeed,
        memclock: newMemClockSpeed,
      });

      // Assert the theoretical performance fields have been updated
      await assertDataRow(page, "FP32(float)", newPerformance[0]);
      await assertDataRow(page, "Texture Rate", newPerformance[1]);
      await assertDataRow(page, "Pixel Rate", newPerformance[2]);
      await assertDataRow(page, "Bandwidth", newPerformance[3]);
    });

    test("modifying the specifications should reflect on the theoretical performance value", async ({
      page,
    }) => {
      const gpu = sampleData[0];
      const newCoresCount = 3840;
      const newTmus = 128;
      const newRops = 64;
      const newBus = 256;

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", String(newCoresCount));

      // Modify the TMUs value
      await editInputField(page, "TMUs", String(newTmus));

      // Modify the ROPs value
      await editInputField(page, "ROPs", String(newRops));

      // Modify the Bus Width value
      await editInputField(page, "Bus Width", String(newBus));

      // Save the changes and wait until edit mode exits before reloading
      await page.getByRole("button", { name: /save/i }).click();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();

      // Reload the current page to verify persistence
      await navigateToGpuPage(page, gpu);

      // Calculate the new performance with the modified values
      const newPerformance = calculatePerformance({
        ...gpu,
        id: "1",
        gpuline: "",
        cores: newCoresCount,
        tmus: newTmus,
        rops: newRops,
        bus: newBus,
      });

      // Assert the theoretical performance fields have been updated
      await assertDataRow(page, "FP32(float)", newPerformance[0]);
      await assertDataRow(page, "Texture Rate", newPerformance[1]);
      await assertDataRow(page, "Pixel Rate", newPerformance[2]);
      await assertDataRow(page, "Bandwidth", newPerformance[3]);
    });

    test("1 should be a valid specification value", async ({ page }) => {
      const gpu = sampleData[0];

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", "1");

      // Modify the TMUs value
      await editInputField(page, "TMUs", "1");

      // Modify the ROPs value
      await editInputField(page, "ROPs", "1");

      // Modify the Bus Width value
      await editInputField(page, "Bus Width", "1");

      // Save the changes and wait until edit mode exits before reloading
      await page.getByRole("button", { name: /save/i }).click();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();

      // Reload the current page to verify persistence
      await navigateToGpuPage(page, gpu);

      // Assert the modified fields have been correctly updated
      await assertDataRow(page, "Cores", "1");
      await assertDataRow(page, "TMUs", "1");
      await assertDataRow(page, "ROPs", "1");
      await assertDataRow(page, "Bus Width", "1 bit");
    });

    test("the VRAM amount should accept a float numeric value", async ({
      page,
    }) => {
      const gpu = sampleData[0];
      const newVramAmount = 0.016;

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the VRAM amount to the minimum accepted
      await editInputField(page, "VRAM", String(newVramAmount));

      // Save the changes and wait until edit mode exits before reloading
      await page.getByRole("button", { name: /save/i }).click();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();

      // Reload the current page to verify persistence
      await navigateToGpuPage(page, gpu);

      // Assert the field has been correctly updated
      await assertDataRow(
        page,
        "VRAM",
        `${newVramAmount * 1000}MB ${gpu.memtype}`,
      );
    });

    test("the Memory Clock speed should accept a float numeric value", async ({
      page,
    }) => {
      const gpu = sampleData[0];
      const newMemClockSpeed = 0.001;

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Memory Clock speed to the minimum accepted
      await editInputField(page, "Memory Clock", String(newMemClockSpeed));

      // Save the changes and wait until edit mode exits before reloading
      await page.getByRole("button", { name: /save/i }).click();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();

      // Reload the current page to verify persistence
      await navigateToGpuPage(page, gpu);
      await assertDataRow(
        page,
        "Memory Clock",
        `${newMemClockSpeed} Gbps effective`,
      );
    });
  });

  test.describe("invalid data", () => {
    test("inserting an invalid value should display a proper error message", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", "0");

      // Save the changes
      await page.getByRole("button", { name: /save/i }).click();

      // Assert an error message is displayed with a validation error message
      await expect(
        page.getByText(/cores must be greater than 0/i),
      ).toBeVisible();

      // Reload the page
      await navigateToGpuPage(page, gpu);

      // Assert the field has not been updated
      await assertDataRow(page, "Cores", String(gpu.cores));
    });

    test("negative values should not be accepted", async ({ page }) => {
      const gpu = sampleData[0];

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", "-1");

      // Modify the Base Clock speed
      await editInputField(page, "Base Clock", "-1");

      // Save the changes
      await page.getByRole("button", { name: /save/i }).click();

      // Assert an error message is displayed with a validation error message
      await expect(
        page.getByText(/cores must be greater than 0/i),
      ).toBeVisible();
      await expect(
        page.getByText(/base clock must be greater than 0/i),
      ).toBeVisible();

      // Reload the page
      await navigateToGpuPage(page, gpu);

      // Assert the fields have not been updated
      await assertDataRow(page, "Cores", String(gpu.cores));
      await assertDataRow(page, "Base Clock", `${gpu.baseclock} MHz`);
    });

    test("empty values should not be accepted", async ({ page }) => {
      const gpu = sampleData[0];

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Modify the Cores count value
      await editInputField(page, "Cores", "");

      // Save the changes
      await page.getByRole("button", { name: /save/i }).click();

      // Assert an error message is displayed with a validation error message
      await expect(
        page.getByText(/cores must be greater than 0/i),
      ).toBeVisible();

      // Reload the page
      await navigateToGpuPage(page, gpu);

      // Assert the field has not been updated
      await assertDataRow(page, "Cores", String(gpu.cores));
    });

    test("integer only fields should should not accept float numeric values", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Activate the Edit mode
      await page.getByRole("button", { name: /edit/i }).click();

      // Enter float values for the fields
      await editInputField(page, "Cores", "1.1");
      await editInputField(page, "TMUs", "1.1");
      await editInputField(page, "ROPs", "1.1");
      await editInputField(page, "Bus Width", "1.1");
      await editInputField(page, "Base Clock", "1.1");
      await editInputField(page, "Boost Clock", "1.1");

      // Save the changes
      await page.getByRole("button", { name: /save/i }).click();

      // Assert an error message is displayed with all validation error messages
      await expect(
        page.getByText(/cores must be an integer value/i),
      ).toBeVisible();
      await expect(
        page.getByText(/tmus must be an integer value/i),
      ).toBeVisible();
      await expect(
        page.getByText(/rops must be an integer value/i),
      ).toBeVisible();
      await expect(
        page.getByText(/bus width must be an integer value/i),
      ).toBeVisible();
      await expect(
        page.getByText(/base clock speed must be an integer value/i),
      ).toBeVisible();
      await expect(
        page.getByText(/boost clock speed must be an integer value/i),
      ).toBeVisible();

      // Reload the page
      await navigateToGpuPage(page, gpu);

      // Assert the fields have not been updated
      await assertDataRow(page, "Cores", String(gpu.cores));
      await assertDataRow(page, "TMUs", String(gpu.tmus));
      await assertDataRow(page, "ROPs", String(gpu.rops));
      await assertDataRow(page, "Bus Width", `${gpu.bus} bit`);
      await assertDataRow(page, "Base Clock", `${gpu.baseclock} MHz`);
      await assertDataRow(page, "Boost Clock", `${gpu.boostclock} MHz`);
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
