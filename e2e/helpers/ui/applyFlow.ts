import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { ensureHomeLoaded, getVacancyDetailsButtons } from "./home";

export type E2EInjectedFile = { dataUrl: string; name: string; type: string };

type E2EWindow = Window & { __E2E_FILE__?: E2EInjectedFile };

export async function injectE2EFile(page: Page, file: E2EInjectedFile): Promise<void> {
    await page.addInitScript(
        ({ f }) => {
            const w = window as unknown as E2EWindow;
            w.__E2E_FILE__ = f;
        },
        { f: file },
    );

    await page.evaluate((f) => {
        const w = window as unknown as E2EWindow;
        w.__E2E_FILE__ = f;
    }, file);
}

export async function pickInjectedResume(page: Page): Promise<void> {
    const modal = page.getByTestId("applyModal.root");
    await expect(modal).toBeVisible({ timeout: 30_000 });

    const alreadyPicked = page.getByTestId("applyModal.removeFile");
    if (await alreadyPicked.isVisible().catch(() => false)) return;

    const pickBtn = page.getByTestId("applyModal.pick");

    await expect
        .poll(async () => pickBtn.isVisible().catch(() => false), {
            timeout: 30_000,
            intervals: [200, 300, 500, 800],
        })
        .toBe(true);

    await pickBtn.click({ timeout: 10_000 });

    await expect
        .poll(async () => alreadyPicked.isVisible().catch(() => false), {
            timeout: 30_000,
            intervals: [200, 300, 500, 800],
        })
        .toBe(true);
}

export async function hardClick(getLocator: () => Locator): Promise<void> {
    const page = getLocator().page();

    for (let attempt = 0; attempt < 3; attempt += 1) {
        const locator = getLocator();
        await expect(locator).toBeVisible({ timeout: 30_000 });

        try {
            await locator.scrollIntoViewIfNeeded();
            await locator.click({ timeout: 10_000 });
            return;
        } catch {
            const box = await locator.boundingBox();
            if (!box) continue;

            await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
            return;
        }
    }

    throw new Error("Failed to click element after retries.");
}

export type ApplyOpenOutcome = "modal" | "toast" | "login" | "disabled" | "none";

async function readApplyDisabledState(btn: Locator): Promise<boolean> {
    const enabled = await btn.isEnabled().catch(() => true);
    if (!enabled) return true;

    const aria = await btn.getAttribute("aria-disabled").catch(() => null);
    if (aria === "true") return true;

    return false;
}

async function clickApplyAndWaitOutcome(page: Page): Promise<ApplyOpenOutcome> {
    const applyBtn = page.getByTestId("vacancyDetails.apply");

    await expect(applyBtn).toBeVisible({ timeout: 30_000 });

    if (await readApplyDisabledState(applyBtn)) return "disabled";

    await hardClick(() => applyBtn);

    const modal = page.getByTestId("applyModal.root");
    const toast = page.getByTestId("toast.root");
    const loginEmail = page.getByTestId("login.email");

    try {
        await expect
            .poll(
                async () => {
                    const [m, t, l, d] = await Promise.all([
                        modal.isVisible().catch(() => false),
                        toast.isVisible().catch(() => false),
                        loginEmail.isVisible().catch(() => false),
                        readApplyDisabledState(applyBtn),
                    ]);
                    return m || t || l || d;
                },
                { timeout: 25_000, intervals: [200, 300, 500, 800] },
            )
            .toBeTruthy();
    } catch {
        return "none";
    }

    if (await modal.isVisible().catch(() => false)) return "modal";
    if (await toast.isVisible().catch(() => false)) return "toast";
    if (await loginEmail.isVisible().catch(() => false)) return "login";
    if (await readApplyDisabledState(applyBtn)) return "disabled";

    return "none";
}

export async function openAnyEligibleVacancyWithApplyModal(page: Page): Promise<void> {
    await ensureHomeLoaded(page);

    const detailsButtons = getVacancyDetailsButtons(page);
    const total = await detailsButtons.count();
    if (total <= 0) throw new Error("No vacancies found on Home list.");

    const maxToTry = Math.min(total, 10);

    for (let i = 0; i < maxToTry; i += 1) {
        const btn = detailsButtons.nth(i);

        await expect(btn).toBeVisible({ timeout: 30_000 });
        await btn.click();

        const details = page.getByTestId("vacancyDetails.content");
        await expect(details).toBeVisible({ timeout: 30_000 });

        const outcome = await clickApplyAndWaitOutcome(page);

        if (outcome === "modal") return;

        if (outcome === "login") {
            throw new Error("Session expired while opening Apply modal.");
        }

        await page.goBack();
        await expect(page.getByTestId("home.list")).toBeVisible({ timeout: 30_000 });
    }

    throw new Error("Could not open Apply modal for any eligible vacancy.");
}
