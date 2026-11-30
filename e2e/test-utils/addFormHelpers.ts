import { expect } from "@playwright/test";

// TypeScript types
import type { Page } from "@playwright/test";
import type { NewGpu } from "@/types/gpu";

// Fill up all fields of the add form
export async function fillAddForm(page: Page, gpuData: NewGpu) {
  await page
    .getByRole("textbox", { name: /manufacturer/i })
    .fill(String(gpuData.manufacturer));
  await page
    .getByRole("textbox", { name: /line/i })
    .fill(String(gpuData.gpuline || ""));
  await page
    .getByRole("textbox", { name: /model/i })
    .fill(String(gpuData.model));
  await page
    .getByRole("spinbutton", { name: /cores/i })
    .fill(String(gpuData.cores));
  await page
    .getByRole("spinbutton", { name: /tmus/i })
    .fill(String(gpuData.tmus));
  await page
    .getByRole("spinbutton", { name: /rops/i })
    .fill(String(gpuData.rops));
  await page
    .getByRole("spinbutton", { name: /vram \(in gb\)/i })
    .fill(String(gpuData.vram));
  await page
    .getByRole("spinbutton", { name: /bus width/i })
    .fill(String(gpuData.bus));
  await page
    .getByRole("textbox", { name: /memory type/i })
    .fill(String(gpuData.memtype));
  await page
    .getByRole("spinbutton", { name: /base clock \(in mhz\)/i })
    .fill(String(gpuData.baseclock));
  await page
    .getByRole("spinbutton", { name: /boost clock \(in mhz\)/i })
    .fill(String(gpuData.boostclock));
  await page
    .getByRole("spinbutton", { name: /memory clock \(in gbps\)/i })
    .fill(String(gpuData.memclock));
}

// Confirm if each input field of the form has the correct data on it
export async function assertInputFieldsData(page: Page, gpuData: NewGpu) {
  await expect(
    page.getByRole("textbox", { name: /manufacturer/i }),
  ).toHaveValue(String(gpuData.manufacturer));
  await expect(page.getByRole("textbox", { name: /line/i })).toHaveValue(
    String(gpuData.gpuline),
  );
  await expect(page.getByRole("textbox", { name: /model/i })).toHaveValue(
    String(gpuData.model),
  );
  await expect(page.getByRole("spinbutton", { name: /cores/i })).toHaveValue(
    String(gpuData.cores),
  );
  await expect(page.getByRole("spinbutton", { name: /tmus/i })).toHaveValue(
    String(gpuData.tmus),
  );
  await expect(page.getByRole("spinbutton", { name: /rops/i })).toHaveValue(
    String(gpuData.rops),
  );
  await expect(
    page.getByRole("spinbutton", { name: /vram \(in gb\)/i }),
  ).toHaveValue(String(gpuData.vram));
  await expect(
    page.getByRole("spinbutton", { name: /bus width/i }),
  ).toHaveValue(String(gpuData.bus));
  await expect(page.getByRole("textbox", { name: /memory type/i })).toHaveValue(
    String(gpuData.memtype),
  );
  await expect(
    page.getByRole("spinbutton", { name: /base clock \(in mhz\)/i }),
  ).toHaveValue(String(gpuData.baseclock));
  await expect(
    page.getByRole("spinbutton", { name: /boost clock \(in mhz\)/i }),
  ).toHaveValue(String(gpuData.boostclock));
  await expect(
    page.getByRole("spinbutton", { name: /memory clock \(in gbps\)/i }),
  ).toHaveValue(String(gpuData.memclock));
}

// Clears out a required field and try to submit the invalid form data
export async function submitEmptyRequiredField(
  page: Page,
  type: Parameters<Page["getByRole"]>[0],
  name: RegExp,
) {
  // Clear the required field
  const inputField = page.getByRole(type, { name: name });
  await inputField.clear();

  // Submit the data
  await page.getByRole("button", { name: /add/i }).click();

  // Wait for the loading message to close
  await expect(page.getByText(/sending data, please wait/i)).not.toBeVisible();

  // Assert an error message is being displayed for the empty field
  const isValueMissing = await inputField.evaluate(
    (el: HTMLInputElement) => el.validity.valueMissing,
  );

  expect(isValueMissing).toBe(true);
}

// Submits a float value on a integer only field
export async function submitNonIntegerField(
  page: Page,
  name: RegExp,
  value: number,
) {
  // Clear the required field
  const inputField = page.getByRole("spinbutton", { name: name });
  await inputField.clear();

  // Fill the integer only field with an invalid number
  await page.getByRole("spinbutton", { name: name }).fill(String(value));

  // Submit the data
  await page.getByRole("button", { name: /add/i }).click();

  // Wait for the loading message to close
  await expect(page.getByText(/sending data, please wait/i)).not.toBeVisible();

  // Assert an error message is being displayed for the integer only field
  const isStepMismatchError = await inputField.evaluate(
    (el: HTMLInputElement) => el.validity.stepMismatch,
  );

  expect(isStepMismatchError).toBe(true);
}
