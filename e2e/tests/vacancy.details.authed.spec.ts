import { test, expect } from "@playwright/test";
import { uiLogin } from "../helpers/uiAuth";
import {readEnvCreds} from "../helpers/env/creds";

test("[V] vacancies: open details from list (authed) (REAL API)", async ({ page }) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";

    const { email, password } = readEnvCreds();

    await uiLogin(page, { email, password, remember: false, apiBaseUrl });

    await page.getByRole("tab", { name: /home/i }).click();

    await expect(page.getByTestId("home.list")).toBeVisible({ timeout: 60_000 });

    const detailsButtons = page.getByTestId(/^home\.vacancy\..+\.details$/);

    await expect
        .poll(async () => detailsButtons.count(), { timeout: 60_000 })
        .toBeGreaterThan(0);

    await detailsButtons.first().click();

    await expect(page.getByTestId("vacancyDetails.content")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("vacancyDetails.apply")).toBeVisible({ timeout: 60_000 });
});
