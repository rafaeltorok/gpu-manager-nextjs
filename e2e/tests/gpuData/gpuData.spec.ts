import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Utils
import calculatePerformance from "@/utils/calculatePerformance";

// Helper functions
import { assertGpuData, assertDataRow } from "../../test-utils/assertDataTable";
import { navigateToGpuPage } from "../../test-utils/navigateToGpuPage";

// Tests
test.describe("testing the GPU data page", () => {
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

  test.describe("basic page rendering", () => {
    test("the full model name should be in the data table title", async ({
      page,
    }) => {
      // Navigate to a card data page
      const gpu = sampleData[0];
      await navigateToGpuPage(page, gpu);

      // Assert the full model name is correct
      await expect(
        page
          .locator("div[aria-label='Data table title']")
          .getByText(`${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`, {
            exact: true,
          }),
      ).toBeVisible();
    });

    test("the return button should be present", async ({ page }) => {
      // Navigate to a card data page
      const gpu = sampleData[0];
      await navigateToGpuPage(page, gpu);

      await expect(page.getByRole("link", { name: /return/i })).toBeVisible();
    });

    test("both navigation arrows should be present when there is a next and previous card available", async ({
      page,
    }) => {
      // Navigate to a card data page
      const gpu = sampleData[1];
      await navigateToGpuPage(page, gpu);

      // Assert both arrow buttons are visible
      await expect(page.getByRole("link", { name: "◀" })).toBeVisible();
      await expect(page.getByRole("link", { name: "▶" })).toBeVisible();
    });

    test("the previous navigation arrow should not be present on the first list entry", async ({
      page,
    }) => {
      // Navigate to the first entry of the list
      const gpu = sampleData[0];
      await navigateToGpuPage(page, gpu);

      // Assert only the next arrow button is visible
      await expect(page.getByRole("link", { name: "◀" })).not.toBeVisible();
      await expect(page.getByRole("link", { name: "▶" })).toBeVisible();
    });

    test("the next navigation arrow should not be present on the last list entry", async ({
      page,
    }) => {
      // Navigate to the last entry of the list
      const gpu = sampleData[sampleData.length - 1];
      await navigateToGpuPage(page, gpu);

      // Assert only the previous arrow button is visible
      await expect(page.getByRole("link", { name: "◀" })).toBeVisible();
      await expect(page.getByRole("link", { name: "▶" })).not.toBeVisible();
    });

    test("the table controls should be present", async ({ page }) => {
      // Navigate to a card data page
      const gpu = sampleData[0];
      await navigateToGpuPage(page, gpu);

      // Assert each button is present
      await expect(
        page.getByRole("button", { name: /override clock/i }),
      ).toBeVisible();
      await expect(page.getByRole("button", { name: /edit/i })).toBeVisible();
      await expect(page.getByRole("button", { name: /remove/i })).toBeVisible();
    });
  });

  test.describe("testing the data inside of the GPU table", () => {
    test("the card specifications and performance should be present", async ({
      page,
    }) => {
      // Navigate to a card page
      const gpu = sampleData[0];
      await navigateToGpuPage(page, gpu);

      // Assert the correct card data is present within the data table
      await assertGpuData(page, gpu);
    });

    test("should display an error message when selecting a non-existing card", async ({
      page,
    }) => {
      // Refresh the page
      await page.goto("/gpus/none");

      // Assert a proper message is being displayed
      await expect(
        page.getByRole("heading", { name: /this page could not be found/i }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    });

    test("a VRAM amount measured in MB should be properly displayed", async ({
      page,
    }) => {
      // Navigate to a card page
      const gpu = sampleData[4];
      await navigateToGpuPage(page, gpu);

      // Assert the VRAM amount has the proper MB suffix
      await assertDataRow(page, "VRAM", `${gpu.vram * 1000}MB ${gpu.memtype}`);
    });

    test("a FP32 performance measured in GFLOPS should be properly displayed", async ({
      page,
    }) => {
      // Navigate to a card page
      const gpu = sampleData[2];
      await navigateToGpuPage(page, gpu);

      // Assert the FP32 performance has the proper GFLOPS suffix
      const performance = calculatePerformance({
        id: "1",
        gpuline: gpu.gpuline || "",
        ...gpu,
      });
      await assertDataRow(page, "FP32(float)", performance[0]);
    });
  });
});
