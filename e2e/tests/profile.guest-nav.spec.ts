import { test, expect } from "@playwright/test";
import { clearSession } from "../helpers/storage/storageUtils";
import { openProfileTab } from "../helpers/ui/nav";

test("[P] profile: guest navigates to Login", async ({ page }) => {
    await clearSession(page);

    await page.goto("/");

    await openProfileTab(page);

    await page.getByTestId("profile.guest.login").click();

    await expect(page.getByTestId("login.email")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("login.password")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("login.submit")).toBeVisible({ timeout: 60_000 });
});

test("[P] profile: guest navigates to Register", async ({ page }) => {
    await clearSession(page);

    await page.goto("/");

    await openProfileTab(page);

    await page.getByTestId("profile.guest.register").click();

    await expect(page.getByTestId("register.email")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("register.password")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("register.submit")).toBeVisible({ timeout: 60_000 });
});