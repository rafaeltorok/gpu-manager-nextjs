import { test, expect } from "@playwright/test";
import { sampleData } from "../../data/sampleData";

// Helper functions
import {
  selectCardsForComparison,
  assertComparisonRow,
  assertClocksPercentageDifferences,
  assertPerformancePercentageDifferences,
  overrideClockSpeedValues,
} from "../../test-utils/comparisonPage";

// Tests
test.describe("the override mode", () => {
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

    // Select both cards for the comparison
    const firstGpu = sampleData[0];
    const secondGpu = sampleData[1];
    await selectCardsForComparison(page, firstGpu, secondGpu);

    // Wait for the comparison to finish loading
    await expect(
      page.getByText(/loading comparison, please wait/i),
    ).not.toBeVisible();

    // Activate the Override mode
    await page
      .getByRole("form", { name: "Comparison table" })
      .getByRole("button", { name: /override/i })
      .click();

    // Confirm the mode has been activated
    await expect(
      page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /cancel/i }),
    ).toBeVisible();
  });

  test.describe("testing the Override mode controls", () => {
    test("the Override button should add input fields to both the Boost and Memory clock areas", async ({
      page,
    }) => {
      // Assert all of the input fields are present within the table
      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='f-boostclock']"),
      ).toBeVisible();
      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='s-boostclock']"),
      ).toBeVisible();

      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='f-memclock']"),
      ).toBeVisible();
      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='s-memclock']"),
      ).toBeVisible();
    });

    test("exiting the Override mode should hide the input fields", async ({
      page,
    }) => {
      // Exit the Override mode
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /cancel/i })
        .click();

      // Assert all of the input fields have been hidden
      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='f-boostclock']"),
      ).not.toBeVisible();
      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='s-boostclock']"),
      ).not.toBeVisible();

      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='f-memclock']"),
      ).not.toBeVisible();
      await expect(
        page
          .getByRole("form", { name: "Comparison table" })
          .locator("input[name='s-memclock']"),
      ).not.toBeVisible();
    });

    test("the Reset button should revert the clock speed values for their original values", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "1";
      const firstMemClockOverride = "1";
      const secondBoostClockOverride = "2";
      const secondMemClockOverride = "2";

      // Override the clock speed values for both cards
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
        secondBoostClockOverride,
        secondMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert that both clock speed values have been updated
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstBoostClockOverride} MHz`,
        `${secondBoostClockOverride} MHz`,
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstMemClockOverride} Gbps effective`,
        `${secondMemClockOverride} Gbps effective`,
      );

      // Reset the clock speed values
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /reset/i })
        .click();

      // Assert that both clock speeds have been reverted to their original values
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

    test("the Cancel button should not override the clock speeds values", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "1";
      const firstMemClockOverride = "1";

      // Override the clock speed values for the first card
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
      );

      // Cancel the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /cancel/i })
        .click();

      // Assert that both clock speed values have remained the same
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstGpu.boostclock} MHz`,
        String(`${secondGpu.boostclock} MHz`),
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstGpu.memclock} Gbps effective`,
        String(`${secondGpu.memclock} Gbps effective`),
      );
    });
  });

  test.describe("altering the clock speed values", () => {
    test("both the boost and memory clock speeds can be overridden", async ({
      page,
    }) => {
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "1";
      const firstMemClockOverride = "1";

      // Override the clock speed values for the first card
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert that both clock speed values have been updated
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstBoostClockOverride} MHz`,
        String(`${secondGpu.boostclock} MHz`),
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstMemClockOverride} Gbps effective`,
        String(`${secondGpu.memclock} Gbps effective`),
      );
    });

    test("the clock speeds values for both cards can be overridden at the same time", async ({
      page,
    }) => {
      const firstBoostClockOverride = "1";
      const firstMemClockOverride = "1";
      const secondBoostClockOverride = "2";
      const secondMemClockOverride = "2";

      // Override the clock speed values for both cards
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
        secondBoostClockOverride,
        secondMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert that the clock speed values for both cards have been updated
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstBoostClockOverride} MHz`,
        `${secondBoostClockOverride} MHz`,
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstMemClockOverride} Gbps effective`,
        `${secondMemClockOverride} Gbps effective`,
      );
    });

    test("the Memory Clock speed field should allow float values", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstMemClockOverride = "0.001";

      // Override the Memory Clock speed field with a non-integer value
      await overrideClockSpeedValues(
        page,
        String(firstGpu.boostclock),
        firstMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert the field value has been updated correctly
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstGpu.boostclock} MHz`,
        `${secondGpu.boostclock} MHz`,
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstMemClockOverride} Gbps effective`,
        `${secondGpu.memclock} Gbps effective`,
      );
    });

    test("invalid clock speeds values should be ignored", async ({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "-1";
      const firstMemClockOverride = "1";
      const secondBoostClockOverride = "2";
      const secondMemClockOverride = "-2";

      // Override the clock speed values for both cards
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
        secondBoostClockOverride,
        secondMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert that only the valid clock speed values have been updated
      await assertComparisonRow(
        page,
        "Boost Clock",
        `${firstGpu.boostclock} MHz`,
        `${secondBoostClockOverride} MHz`,
      );
      await assertComparisonRow(
        page,
        "Memory Clock",
        `${firstMemClockOverride} Gbps effective`,
        `${secondGpu.memclock} Gbps effective`,
      );
    });

    test("zero is an invalid clock speed value", async ({ page }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "0";

      // Override one of the clock speed values to 0
      await overrideClockSpeedValues(page, firstBoostClockOverride);

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert the invalid clock speed value has not been updated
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

    test("a non-integer value for the Boost Clock speed should not be allowed", async ({
      page,
    }) => {
      const firstBoostClockOverride = "0.1";

      // Override the Boost Clock speed with a non-integer value
      await overrideClockSpeedValues(page, firstBoostClockOverride);

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert an error message is being displayed for the integer only field
      const inputField = page
        .getByRole("form", { name: "Comparison table" })
        .locator("input[name='f-boostclock']");

      const isStepMismatchError = await inputField.evaluate(
        (el: HTMLInputElement) => el.validity.stepMismatch,
      );

      expect(isStepMismatchError).toBe(true);
    });
  });

  test.describe("the percentage differences in the Override mode", () => {
    test("the overridden clock speeds should automatically update the percentage differences", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "1";
      const firstMemClockOverride = "1";

      // Override the clock speed values for the first card
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Assert that the percentage differences for the clock speeds have been updated
      await assertClocksPercentageDifferences(
        page,
        {
          ...firstGpu,
          boostclock: Number(firstBoostClockOverride),
          memclock: Number(firstMemClockOverride),
        },
        secondGpu,
      );

      // Assert that the percentage differences for the theoretical performance fields have been updated
      await assertPerformancePercentageDifferences(
        page,
        {
          ...firstGpu,
          boostclock: Number(firstBoostClockOverride),
          memclock: Number(firstMemClockOverride),
        },
        secondGpu,
      );
    });

    test("clicking on the Reset button should display the original percentage differences", async ({
      page,
    }) => {
      const firstGpu = sampleData[0];
      const secondGpu = sampleData[1];
      const firstBoostClockOverride = "1";
      const firstMemClockOverride = "1";
      const secondBoostClockOverride = "2";
      const secondMemClockOverride = "2";

      // Override the clock speed values for both cards
      await overrideClockSpeedValues(
        page,
        firstBoostClockOverride,
        firstMemClockOverride,
        secondBoostClockOverride,
        secondMemClockOverride,
      );

      // Confirm the changes
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /confirm/i })
        .click();

      // Reset the clock speed values
      await page
        .getByRole("form", { name: "Comparison table" })
        .getByRole("button", { name: /reset/i })
        .click();

      // Assert that both clock speeds have been reverted to their original values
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

      // Assert that the percentage differences for the clock speeds have been reverted to their original values
      await assertClocksPercentageDifferences(page, firstGpu, secondGpu);

      // Assert that the percentage differences for the theoretical performance fields have been updated
      await assertPerformancePercentageDifferences(page, firstGpu, secondGpu);
    });
  });

  test.afterAll(async ({ request }) => {
    // Clear the database after all tests have been completed
    const resetResponse = await request.post("/api/tests/reset");
    expect(resetResponse.ok()).toBeTruthy();
  });
});
