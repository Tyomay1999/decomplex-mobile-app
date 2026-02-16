import {test, expect} from "@playwright/test";
import {apiPattern} from "../helpers/api/url";
import {realLoginAndPersist} from "../helpers/auth/realAuth";

test("[A] auth: startup with guest session shows guest actions", async ({page}) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";

    await page.route(apiPattern(apiBaseUrl), async (route) => route.continue());

    await page.goto("/");

    await page.getByRole("tab", {name: /profile/i}).click();
    await expect(page.getByTestId("profile.guest.login")).toBeVisible();
    await expect(page.getByTestId("profile.guest.register")).toBeVisible();
    await expect(page.getByTestId("profile.account.myApplications")).toHaveCount(0);
    await expect(page.getByTestId("profile.account.logout")).toHaveCount(0);
});

test("[A] auth: startup with persisted session shows account actions", async ({page}) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";

    await realLoginAndPersist(page, apiBaseUrl);
    await page.route(apiPattern(apiBaseUrl), async (route) => route.continue());

    await page.goto("/");

    await page.getByRole("tab", {name: /profile/i}).click();
    await expect(page.getByTestId("profile.guest.login")).toHaveCount(0);
    await expect(page.getByTestId("profile.guest.register")).toHaveCount(0);
    await expect(page.getByTestId("profile.account.myApplications")).toBeVisible({timeout: 60_000});
    await expect(page.getByTestId("profile.account.logout")).toBeVisible({timeout: 60_000});
});
