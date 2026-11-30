import { expect } from "@playwright/test";

// Utils
import calculatePerformance from "@/utils/calculatePerformance";

// TypeScript types
import type { Page } from "@playwright/test";
import type { NewGpu } from "@/types/gpu";

// Assert each one of the data rows within the table has the correct value respective to their labels
export async function assertDataRow(page: Page, name: string, value: string) {
  // Get all of the table's rows
  const dataRows = page.locator("[aria-label='Data table row']");

  // Filter the row by its label name
  const currentRow = dataRows.filter({
    has: page
      .locator("div[aria-label='Data table row label']")
      .getByText(name, { exact: true }),
  });

  // Get the value section of the row
  const rowValue = currentRow.locator("div[aria-label='Data table row value']");

  // Assert the row value is correct
  await expect(rowValue).toHaveText(value);
}

// Wrapper for the assertDataRow function, check if every single row of the data table is correct
export async function assertGpuData(page: Page, gpu: NewGpu) {
  // Format the VRAM suffix in either MB or GB
  const vramToDisplay =
    gpu.vram < 1 ? `${gpu.vram * 1000}MB` : `${gpu.vram}GB`;

  // Assert the specification rows are correct
  await assertDataRow(page, "Cores", String(gpu.cores));
  await assertDataRow(page, "TMUs", String(gpu.tmus));
  await assertDataRow(page, "ROPs", String(gpu.rops));
  await assertDataRow(page, "VRAM", String(`${vramToDisplay} ${gpu.memtype}`));
  await assertDataRow(page, "Bus Width", String(`${gpu.bus} bit`));

  // Assert the clock speeds rows are correct
  await assertDataRow(page, "Base Clock", String(`${gpu.baseclock} MHz`));
  await assertDataRow(page, "Boost Clock", String(`${gpu.boostclock} MHz`));
  await assertDataRow(
    page,
    "Memory Clock",
    String(`${gpu.memclock} Gbps effective`),
  );

  // Assert the theoretical performance rows are correct
  const performance = calculatePerformance({
    id: "1",
    gpuline: gpu.gpuline || "",
    ...gpu,
  });
  await assertDataRow(page, "FP32(float)", performance[0]);
  await assertDataRow(page, "Texture Rate", performance[1]);
  await assertDataRow(page, "Pixel Rate", performance[2]);
  await assertDataRow(page, "Bandwidth", performance[3]);
}
