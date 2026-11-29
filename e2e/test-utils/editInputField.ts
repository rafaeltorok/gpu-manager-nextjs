import type { Page } from "@playwright/test";

export default async function editInputField(page: Page, label: string, value: number) {
  const input = page.getByRole("spinbutton", { name: label });
  await input.fill(String(value));
}
