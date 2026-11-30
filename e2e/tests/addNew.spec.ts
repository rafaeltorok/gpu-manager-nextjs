import { test, expect } from "@playwright/test";
import { sampleData } from "../data/sampleData";

// TypeScript types
import type { NewGpu } from "@/types/gpu";

// Helper functions
import { assertGpuData } from "../test-utils/assertDataTable";

// Helper functions
import {
  fillAddForm,
  assertInputFieldsData,
  submitEmptyRequiredField,
  submitNonIntegerField,
} from "../test-utils/addFormHelpers";

// Tests
test.describe("testing the Add New graphics card form", () => {
  test.beforeEach(async ({ request, page }) => {
    // Reset the database before running adding the sample data
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();

    // Navigate to the Add New page
    await page.goto("/gpus/add");

    // Confirm the current page is the correct one
    await expect(page).toHaveTitle(/add new graphics card | gpu manager/i);
    await expect(page.getByText(/add new graphics card/i)).toBeVisible();
  });

  test.describe("basic page functionality", () => {
    test("all of the input fields from the form should be rendered", async ({
      page,
    }) => {
      await expect(
        page.getByRole("textbox", { name: /manufacturer/i }),
      ).toBeVisible();
      await expect(page.getByRole("textbox", { name: /line/i })).toBeVisible();
      await expect(page.getByRole("textbox", { name: /model/i })).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /cores/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /tmus/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /rops/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /vram \(in gb\)/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /bus width/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("textbox", { name: /memory type/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /base clock \(in mhz\)/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /boost clock \(in mhz\)/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("spinbutton", { name: /memory clock \(in gbps\)/i }),
      ).toBeVisible();

      // Assert the add button is present
      await expect(page.getByRole("button", { name: /add/i })).toBeVisible();
    });

    test("the input fields can be filled", async ({ page }) => {
      const gpu = sampleData[0];

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Confirm the correct data is present on each input field
      await assertInputFieldsData(page, gpu);
    });

    test("submitting the data should display a sending data message", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Confirm the correct data is present on each input field
      await assertInputFieldsData(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Assert a loading message is being displayed
      await expect(page.getByText(/sending data, please wait/i)).toBeVisible();
    });
  });

  test.describe("valid input data", () => {
    test("valid data should be successfully submitted", async ({ page }) => {
      const gpu = sampleData[0];

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Wait for the loading message to close
      await expect(
        page.getByText(/sending data, please wait/i),
      ).not.toBeVisible();

      // Confirm the page has been redirected to the new graphics card info page
      await expect(page).toHaveTitle(
        new RegExp(`${gpu.model} | gpu manager`, "i"),
      );

      // Assert the same input data from the form is present within the card data table
      await assertGpuData(page, gpu);
    });

    test("the GPU line field is optional", async ({ page }) => {
      const gpu = { ...sampleData[0], gpuline: "" };

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Wait for the loading message to close
      await expect(
        page.getByText(/sending data, please wait/i),
      ).not.toBeVisible();

      // Confirm the page has been redirected to the new graphics card info page
      await expect(page).toHaveTitle(
        new RegExp(`${gpu.model} | gpu manager`, "i"),
      );

      // Assert the same input data from the form is present within the card data table
      await assertGpuData(page, gpu);
    });

    test("the minimum values for each field should be accepted", async ({
      page,
    }) => {
      const gpu: NewGpu = {
        manufacturer: "AMD",
        gpuline: "",
        model: "RTX",
        cores: 1,
        tmus: 1,
        rops: 1,
        vram: 0.016,
        bus: 1,
        memtype: "DDR",
        baseclock: 1,
        boostclock: 1,
        memclock: 0.001,
      };

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Wait for the loading message to close
      await expect(
        page.getByText(/sending data, please wait/i),
      ).not.toBeVisible();

      // Confirm the page has been redirected to the new graphics card info page
      await expect(page).toHaveTitle(
        new RegExp(`${gpu.model} | gpu manager`, "i"),
      );

      // Assert the same input data from the form is present within the card data table
      await assertGpuData(page, gpu);
    });

    test("non-integer values for the VRAM amount should be accepted", async ({
      page,
    }) => {
      const gpu = {
        ...sampleData[0],
        vram: 0.1,
      };

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Wait for the loading message to close
      await expect(
        page.getByText(/sending data, please wait/i),
      ).not.toBeVisible();

      // Confirm the page has been redirected to the new graphics card info page
      await expect(page).toHaveTitle(
        new RegExp(`${gpu.model} | gpu manager`, "i"),
      );

      // Assert the correct VRAM amount is present within the card info page
      await assertGpuData(page, gpu);
    });

    test("non-integer values for the Memory Clock speed should be accepted", async ({
      page,
    }) => {
      const gpu = {
        ...sampleData[0],
        memclock: 0.1,
      };

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Wait for the loading message to close
      await expect(
        page.getByText(/sending data, please wait/i),
      ).not.toBeVisible();

      // Confirm the page has been redirected to the new graphics card info page
      await expect(page).toHaveTitle(
        new RegExp(`${gpu.model} | gpu manager`, "i"),
      );

      // Assert the correct Memory Clock speed is present within the card info page
      await assertGpuData(page, gpu);
    });
  });

  test.describe("invalid input data", () => {
    test("values below the minimum should not be accepted", async ({
      page,
    }) => {
      const gpu: NewGpu = {
        manufacturer: "AM",
        gpuline: "",
        model: "RT",
        cores: 0,
        tmus: 0,
        rops: 0,
        vram: 0.015,
        bus: 0,
        memtype: "DR",
        baseclock: 0,
        boostclock: 0,
        memclock: 0,
      };

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Submit the data
      await page.getByRole("button", { name: /add/i }).click();

      // Wait for the loading message to close
      await expect(
        page.getByText(/sending data, please wait/i),
      ).not.toBeVisible();

      // Assert the error messages for each field are being displayed inside of the form
      await expect(
        page
          .locator("div")
          .filter({
            hasText: /^manufacturer name must be at least 3 chars long$/i,
          }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({ hasText: /^model must be at least 3 chars long$/i }),
      ).toBeVisible();
      await expect(
        page.locator("div").filter({ hasText: /^cores must be at least 1$/i }),
      ).toBeVisible();
      await expect(
        page.locator("div").filter({ hasText: /^tmus must be at least 1$/i }),
      ).toBeVisible();
      await expect(
        page.locator("div").filter({ hasText: /^rops must be at least 1$/i }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({ hasText: /^vram must be at least 16mb$/i }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({ hasText: /^bus width must be at least 1$/i }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({ hasText: /^memory type must be at least 3 chars long$/i }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({ hasText: /^base clock must be at least 1$/i }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({ hasText: /^boost clock must be at least 1$/i }),
      ).toBeVisible();
      await expect(
        page
          .locator("div")
          .filter({
            hasText: /^memory clock must be at least 1 mbps effective$/i,
          }),
      ).toBeVisible();
    });

    test("required fields should not allow empty values", async ({ page }) => {
      const gpu = sampleData[0];

      // Fill the add form with the sample data
      await fillAddForm(page, gpu);

      // Empty Manufacturer field
      await submitEmptyRequiredField(page, "textbox", /manufacturer/i);

      // Empty Model field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "textbox", /model/i);

      // Empty Cores field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "spinbutton", /cores/i);

      // Empty TMUs field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "spinbutton", /tmus/i);

      // Empty ROPs field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "spinbutton", /rops/i);

      // Empty VRAM field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "spinbutton", /vram \(in gb\)/i);

      // Empty Bus Width field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "spinbutton", /bus width/i);

      // Empty Memory Type field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(page, "textbox", /memory type/i);

      // Empty Base Clock speed field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(
        page,
        "spinbutton",
        /base clock \(in mhz\)/i,
      );

      // Empty Boost Clock speed field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(
        page,
        "spinbutton",
        /boost clock \(in mhz\)/i,
      );

      // Empty Memory Clock speed field
      await fillAddForm(page, gpu);
      await submitEmptyRequiredField(
        page,
        "spinbutton",
        /memory clock \(in gbps\)/i,
      );
    });

    test("integer only fields should not accept numeric float values", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Enter an invalid value on the Cores field
      await fillAddForm(page, gpu);
      await submitNonIntegerField(page, /cores/i, 1.1);

      // Enter an invalid value on the TMUs field
      await fillAddForm(page, gpu);
      await submitNonIntegerField(page, /tmus/i, 1.1);

      // Enter an invalid value on the ROPs field
      await fillAddForm(page, gpu);
      await submitNonIntegerField(page, /rops/i, 1.1);

      // Enter an invalid value on the Bus Width field
      await fillAddForm(page, gpu);
      await submitNonIntegerField(page, /bus width/i, 1.1);

      // Enter an invalid value on the Base Clock speed field
      await fillAddForm(page, gpu);
      await submitNonIntegerField(page, /base clock \(in mhz\)/i, 1.1);

      // Enter an invalid value on the Boost Clock speed field
      await fillAddForm(page, gpu);
      await submitNonIntegerField(page, /boost clock \(in mhz\)/i, 1.1);
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
