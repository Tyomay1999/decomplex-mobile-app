import { test, expect } from "@playwright/test";

test("[S] app: renders Home list container", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("home.list")).toBeVisible();
});
