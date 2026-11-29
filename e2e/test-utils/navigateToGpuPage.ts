import { expect } from "@playwright/test";
import { generateSlug } from "@/utils/slug";

// TypeScript types
import type { Page } from "@playwright/test";
import type { NewGpu } from "@/types/gpu";

export async function navigateToGpuPage(page: Page, gpu: NewGpu) {
  // Navigate to the GPU page
  const slug = generateSlug(`${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`);
  await page.goto(`/gpus/${slug}`);

  // Assert the full model name is correct
  await expect(
    page
      .locator("div[aria-label='Data table title']")
      .getByText(`${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`, {
        exact: true,
      }),
  ).toBeVisible();
}
