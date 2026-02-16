import { test, expect } from "@playwright/test";
import { mockRedirectToLoginOnFirst401 } from "../helpers/auth/mockAuth";

test("[A] auth: redirect to Login on 401", async ({ page }) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";

    await mockRedirectToLoginOnFirst401(page, apiBaseUrl);

    await page.goto("/");

    await expect(page.getByTestId("login.email")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("login.password")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("login.submit")).toBeVisible({ timeout: 60_000 });
});