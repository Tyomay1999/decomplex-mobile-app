import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

export async function openProfileTab(page: Page): Promise<void> {
    await page.getByRole("tab", { name: /profile/i }).click();
    await expect(page.getByTestId("profile.header")).toBeVisible({ timeout: 60_000 });
}

export async function openHomeTab(page: Page): Promise<void> {
    await page.getByRole("tab", { name: /home/i }).click();
}