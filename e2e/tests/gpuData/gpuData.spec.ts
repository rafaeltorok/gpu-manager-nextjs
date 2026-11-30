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

  test.describe("the remove button", () => {
    test.beforeEach(async ({ request, page }) => {
      // Reset the database before running adding the sample data
      const resetResponse = await request.post("/api/tests/reset");
      expect(resetResponse.ok()).toBeTruthy();

      // Add a sample card for the removal tests
      const gpu = sampleData[0];
      const response = await request.post("/api/gpus", {
        data: { ...gpu },
      });
      expect(response.ok()).toBeTruthy();

      // Navigate to the card data page
      await navigateToGpuPage(page, gpu);
    });

    test("the button should display a confirmation message", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Click on the Remove button
      await page.getByRole("button", { name: /remove/i }).click();

      // Assert a confirmation message is displayed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${gpu.manufacturer} ${gpu.gpuline} ${gpu.model} from the list?`,
            "i",
          ),
        ),
      ).toBeVisible();

      // Confirm both buttons are visible within the popup dialog message
      await expect(
        page.getByRole("button", { name: /confirm/i }),
      ).toBeVisible();
      await expect(page.getByRole("button", { name: /cancel/i })).toBeVisible();
    });

    test("clicking on the Confirm button should remove the card from the list", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Click on the Remove button
      await page.getByRole("button", { name: /remove/i }).click();

      // Assert a confirmation message is displayed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${gpu.manufacturer} ${gpu.gpuline} ${gpu.model} from the list?`,
            "i",
          ),
        ),
      ).toBeVisible();

      // Click on the Confirm button to remove the current card
      await page.getByRole("button", { name: /confirm/i }).click();

      // Assert the confirmation message has been closed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${gpu.manufacturer} ${gpu.gpuline} ${gpu.model} from the list?`,
            "i",
          ),
        ),
      ).not.toBeVisible();

      // Confirm it has been redirected to the cards list page
      await expect(page).toHaveTitle(/gpus | gpu manager/i);

      // Assert the card is not present on the list anymore
      await expect(
        page.getByText(/no graphics cards are available/i),
      ).toBeVisible();
      await expect(
        page.getByRole("link", {
          name: `${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`,
        }),
      ).not.toBeVisible();
    });

    test("clicking on the Cancel button should not remove the card from the list", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Click on the Remove button
      await page.getByRole("button", { name: /remove/i }).click();

      // Assert a confirmation message is displayed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${gpu.manufacturer} ${gpu.gpuline} ${gpu.model} from the list?`,
            "i",
          ),
        ),
      ).toBeVisible();

      // Click on the Cancel button
      await page.getByRole("button", { name: /cancel/i }).click();

      // Confirm the current page is still the card info page
      await expect(page).toHaveTitle(
        new RegExp(`${gpu.model} | GPU Manager`, "i"),
      );
      await expect(
        page
          .locator("div[aria-label='Data table title']")
          .getByText(`${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`, {
            exact: true,
          }),
      ).toBeVisible();

      // Navigate to the cards list page
      await page.goto("/gpus");
      await expect(page).toHaveTitle(/gpus | gpu manager/i);

      // Assert the card is still present on the list
      await expect(
        page.getByRole("link", {
          name: `${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`,
        }),
      ).toBeVisible();
    });

    test("removing a card should automatically redirect to the cards list page", async ({
      page,
    }) => {
      const gpu = sampleData[0];

      // Click on the Remove button
      await page.getByRole("button", { name: /remove/i }).click();

      // Assert a confirmation message is displayed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${gpu.manufacturer} ${gpu.gpuline} ${gpu.model} from the list?`,
            "i",
          ),
        ),
      ).toBeVisible();

      // Click on the Confirm button to remove the current card
      await page.getByRole("button", { name: /confirm/i }).click();

      // Assert the confirmation message has been closed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${gpu.manufacturer} ${gpu.gpuline} ${gpu.model} from the list?`,
            "i",
          ),
        ),
      ).not.toBeVisible();

      // Assert is it currently on the cards list view
      await expect(page).toHaveTitle(/gpus | gpu manager/i);
      await expect(
        page.getByText(/no graphics cards are available/i),
      ).toBeVisible();
    });

    test("removing a card should not remove any other cards besides the current one", async ({
      request,
      page,
    }) => {
      const firstGpu = sampleData[0];

      // Add another sample card for the test
      const secondGpu = sampleData[1];
      const response = await request.post("/api/gpus", {
        data: { ...secondGpu },
      });
      expect(response.ok()).toBeTruthy();

      // Navigate to the second card info page
      await navigateToGpuPage(page, secondGpu);

      // Click on the Remove button
      await page.getByRole("button", { name: /remove/i }).click();

      // Assert a confirmation message is displayed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model} from the list?`,
            "i",
          ),
        ),
      ).toBeVisible();

      // Click on the Confirm button to remove the current card
      await page.getByRole("button", { name: /confirm/i }).click();

      // Assert the confirmation message has been closed
      await expect(
        page.getByText(
          new RegExp(
            `remove ${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model} from the list?`,
            "i",
          ),
        ),
      ).not.toBeVisible();

      // Confirm it has been redirected to the cards list page
      await expect(page).toHaveTitle(/gpus | gpu manager/i);

      // Assert only the second card has been removed
      await expect(
        page.getByRole("link", {
          name: `${firstGpu.manufacturer} ${firstGpu.gpuline} ${firstGpu.model}`,
        }),
      ).toBeVisible();

      await expect(
        page.getByRole("link", {
          name: `${secondGpu.manufacturer} ${secondGpu.gpuline} ${secondGpu.model}`,
        }),
      ).not.toBeVisible();
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
