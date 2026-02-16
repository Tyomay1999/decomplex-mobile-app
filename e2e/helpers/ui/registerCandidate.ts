import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

export type RegisterCandidateInput = {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
};

export type RegisteredCreds = { email: string; password: string };

function buildUniqueEmail(baseEmail: string): string {
    const at = baseEmail.indexOf("@");
    const stamp = `e2e_${Date.now()}`;

    if (at < 0) return `${stamp}@example.com`;

    const local = baseEmail.slice(0, at).trim() || "user";
    const domain = baseEmail.slice(at + 1).trim() || "example.com";

    return `${local}+${stamp}@${domain}`;
}

export async function uiRegisterCandidate(page: Page, input: RegisterCandidateInput): Promise<RegisteredCreds> {
    const email = buildUniqueEmail(input.email);

    await page.goto("/");

    await page.getByRole("tab", { name: /profile/i }).click();
    await expect(page.getByTestId("profile.guest.register")).toBeVisible({ timeout: 60_000 });
    await page.getByTestId("profile.guest.register").click();

    await expect(page.getByTestId("register.firstName")).toBeVisible({ timeout: 60_000 });

    await page.getByTestId("register.firstName").fill(input.firstName);
    await page.getByTestId("register.lastName").fill(input.lastName);
    await page.getByTestId("register.email").fill(email);
    await page.getByTestId("register.password").fill(input.password);

    const registerRespPromise = page.waitForResponse((resp) => {
        const url = resp.url();
        return resp.request().method() === "POST" && /\/auth\/register\/candidate(\?|$)/.test(url);
    });

    await page.getByTestId("register.submit").click();

    const registerResp = await registerRespPromise;
    expect(registerResp.ok()).toBeTruthy();

    return { email, password: input.password };
}
