import type { Page } from "@playwright/test";

export default async function editInputField(
  page: Page,
  label: string,
  value: string,
) {
  const input = page.getByRole("spinbutton", { name: label });
  await input.fill(value);
}
