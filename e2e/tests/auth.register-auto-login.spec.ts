import { test, expect } from "@playwright/test";
import { uiRegisterCandidate } from "../helpers/ui/registerCandidate";

test("[A] auth: register -> auto login -> profile shows account actions (REAL API)", async ({ page }) => {
    const email = `user_${Date.now()}@decomplex.io`;

    await uiRegisterCandidate(page, {
        email,
        password: "Passw0rd!",
        firstName: "John",
        lastName: "Doe",
    });

    await page.getByRole("tab", { name: /profile/i }).click();
    await expect(page.getByTestId("profile.account.logout")).toBeVisible({ timeout: 60_000 });
});
