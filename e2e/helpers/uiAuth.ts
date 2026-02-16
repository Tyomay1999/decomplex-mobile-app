import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { storageKeys } from "./storage/keys";
import { waitTokensInStorage } from "./storage/storageUtils";
import { escapeRegex, withApi } from "./api/url";

export type UiLoginOptions = {
    email: string;
    password: string;
    remember: boolean;
    apiBaseUrl: string;
};

export async function uiLogin(page: Page, options: UiLoginOptions): Promise<void> {
    const loginUrl = withApi(options.apiBaseUrl, "/auth/login");
    const loginUrlRe = new RegExp(`^${escapeRegex(loginUrl)}(\\?|$)`);

    await page.goto("/");

    await page.getByRole("tab", { name: /profile/i }).click();

    await expect(page.getByTestId("profile.guest.login")).toBeVisible({ timeout: 60_000 });
    await page.getByTestId("profile.guest.login").click();

    await expect(page.getByTestId("login.email")).toBeVisible({ timeout: 60_000 });

    await page.getByTestId("login.email").fill(options.email);
    await page.getByTestId("login.password").fill(options.password);

    if (options.remember) {
        await expect(page.getByTestId("login.remember")).toBeVisible({ timeout: 60_000 });
        await page.getByTestId("login.remember").click();
    }

    const respPromise = page.waitForResponse((resp) => {
        if (!loginUrlRe.test(resp.url())) return false;
        return resp.request().method() === "POST";
    });

    await page.getByTestId("login.submit").click();

    const resp = await respPromise;
    expect(resp.ok()).toBeTruthy();

    await waitTokensInStorage(page);

    await page.getByRole("tab", { name: /profile/i }).click();
    await expect(page.getByTestId("profile.account.logout")).toBeVisible({ timeout: 60_000 });
}

export async function clearSession(page: Page): Promise<void> {
    await page.addInitScript(
        ({ keys }) => {
            const all = [keys.accessToken, keys.refreshToken, keys.fingerprintHash, keys.language];

            for (const k of all) {
                try {
                    localStorage.removeItem(k);
                } catch {
                    void 0;
                }
                try {
                    sessionStorage.removeItem(k);
                } catch {
                    void 0;
                }
            }
        },
        { keys: storageKeys },
    );
}
