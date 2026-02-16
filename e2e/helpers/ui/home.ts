import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

type HomeState = "skeleton" | "inline" | "list";

export function getVacancyDetailsButtons(page: Page): Locator {
    return page.getByTestId(/^home\.vacancy\..+\.details$/);
}

export function getVacancyDetailsButtonById(page: Page, vacancyId: string): Locator {
    return page.getByTestId(`home.vacancy.${vacancyId}.details`);
}

async function safeIsVisible(locator: Locator): Promise<boolean> {
    try {
        return await locator.isVisible();
    } catch {
        return false;
    }
}

async function safeCount(locator: Locator): Promise<number> {
    try {
        return await locator.count();
    } catch {
        return 0;
    }
}

async function kickHomeTab(page: Page): Promise<void> {
    const homeTab = page.getByRole("tab", { name: /home/i });
    const c = await safeCount(homeTab);
    if (c === 0) return;

    try {
        await homeTab.click({ timeout: 5_000 });
    } catch {
        return;
    }
}

async function ensureOnHome(page: Page): Promise<void> {
    if (!page.url().endsWith("/")) {
        await page.goto("/");
        return;
    }

    await kickHomeTab(page);
}

async function detectHomeState(page: Page): Promise<HomeState> {
    const skeleton = page.getByTestId("home.skeleton");
    if (await safeIsVisible(skeleton)) return "skeleton";

    const inline = page.getByTestId("home.inlineState");
    if (await safeIsVisible(inline)) return "inline";

    const list = page.getByTestId("home.list");
    if (await safeIsVisible(list)) return "list";

    const winner = await Promise.race<Promise<HomeState | null>>([
        skeleton
            .waitFor({ state: "visible", timeout: 10_000 })
            .then(() => "skeleton" as const)
            .catch(() => null),
        inline
            .waitFor({ state: "visible", timeout: 10_000 })
            .then(() => "inline" as const)
            .catch(() => null),
        list.waitFor({ state: "visible", timeout: 10_000 }).then(() => "list" as const).catch(() => null),
    ]);

    return winner ?? "skeleton";
}

async function waitSkeletonGone(page: Page, timeoutMs: number): Promise<void> {
    const skeleton = page.getByTestId("home.skeleton");

    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
        const visible = await safeIsVisible(skeleton);
        if (!visible) return;
        await page.waitForTimeout(120);
    }
}

async function tryInlineRetry(page: Page): Promise<boolean> {
    const inline = page.getByTestId("home.inlineState");
    const retry = page.getByTestId("home.retry");

    const inlineVisible = await safeIsVisible(inline);
    if (!inlineVisible) return false;

    const retryVisible = await safeIsVisible(retry);
    if (!retryVisible) return false;

    try {
        await retry.click({ timeout: 10_000, force: true });
        return true;
    } catch {
        return false;
    }
}

async function waitDetailsButtons(page: Page, timeoutMs: number): Promise<void> {
    const buttons = getVacancyDetailsButtons(page);

    await expect
        .poll(async () => {
            const c = await safeCount(buttons);
            return c;
        }, { timeout: timeoutMs, intervals: [200, 300, 500, 800, 1200] })
        .toBeGreaterThan(0);
}

export async function ensureHomeLoaded(page: Page): Promise<void> {
    const list = page.getByTestId("home.list");
    const detailsButtons = getVacancyDetailsButtons(page);

    const listVisible = await safeIsVisible(list);
    if (listVisible) {
        const c = await safeCount(detailsButtons);
        if (c > 0) return;
    }

    await ensureOnHome(page);

    const startedAt = Date.now();
    const timeoutMs = 60_000;

    while (Date.now() - startedAt < timeoutMs) {
        const state = await detectHomeState(page);

        if (state === "skeleton") {
            await waitSkeletonGone(page, 12_000);
            continue;
        }

        if (state === "inline") {
            const retried = await tryInlineRetry(page);
            if (!retried) {
                await page.waitForTimeout(250);
            }
            continue;
        }

        if (state === "list") {
            const visibleNow = await safeIsVisible(list);
            if (!visibleNow) {
                await page.waitForTimeout(200);
                continue;
            }

            const c = await safeCount(detailsButtons);
            if (c > 0) return;

            await kickHomeTab(page);
            await page.waitForTimeout(250);
            continue;
        }
    }

    await expect(list).toBeVisible({ timeout: 5_000 });
    await waitDetailsButtons(page, 5_000);
}

export async function openFirstVacancyDetailsFromHome(page: Page): Promise<void> {
    await ensureHomeLoaded(page);

    const detailsButtons = getVacancyDetailsButtons(page);
    await detailsButtons.first().click();

    await expect(page.getByTestId("vacancyDetails.content")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("vacancyDetails.apply")).toBeVisible({ timeout: 30_000 });
}

export async function openVacancyDetailsFromHomeById(page: Page, vacancyId: string): Promise<void> {
    await ensureHomeLoaded(page);

    const btn = getVacancyDetailsButtonById(page, vacancyId);

    await expect
        .poll(async () => {
            const v = await safeIsVisible(btn);
            return v;
        }, { timeout: 60_000, intervals: [200, 300, 500, 800, 1200] })
        .toBe(true);



    await expect(page.getByTestId("vacancyDetails.content")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("vacancyDetails.apply")).toBeVisible({ timeout: 30_000 });
}
