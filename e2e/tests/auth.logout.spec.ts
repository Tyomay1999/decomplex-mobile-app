import { test, expect } from "@playwright/test";
import { mockAuthedSessionForProfile } from "../helpers/auth/mockAuth";

test("[A] auth: logout -> confirm -> redirect to Login", async ({ page }) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";

    await mockAuthedSessionForProfile(page, apiBaseUrl);

    await page.goto("/");

    await page.getByRole("tab", { name: /profile/i }).click();

    await expect(page.getByTestId("profile.account.logout")).toBeVisible();
    await page.getByTestId("profile.account.logout").click();

    await expect(page.getByTestId("profile.logoutModal.overlay")).toBeVisible();
    await expect(page.getByTestId("profile.logoutModal.confirm")).toBeVisible();
    await page.getByTestId("profile.logoutModal.confirm").click();

    const getCount = (page as unknown as { __logoutCount?: () => number }).__logoutCount;
    await expect.poll(() => (getCount ? getCount() : 0), { timeout: 10_000 }).toBe(1);

    await expect(page.getByTestId("login.screen")).toBeVisible();
    await expect(page.getByTestId("login.email")).toBeVisible();
    await expect(page.getByTestId("login.password")).toBeVisible();
    await expect(page.getByTestId("login.submit")).toBeVisible();
});