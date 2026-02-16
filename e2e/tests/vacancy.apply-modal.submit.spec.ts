import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import path from "path";
import { uiRegisterCandidate } from "../helpers/ui/registerCandidate";
import { injectE2EFile, openAnyEligibleVacancyWithApplyModal, pickInjectedResume } from "../helpers/ui/applyFlow";

type ToastKind = "success" | "error" | "info";

type InjectedFile = {
    dataUrl: string;
    name: string;
    type: string;
};

async function toDataUrl(filePath: string, mime: string): Promise<string> {
    const { promises: fs } = await import("fs");
    const buf = await fs.readFile(filePath);
    const b64 = buf.toString("base64");
    return `data:${mime};base64,${b64}`;
}

async function readToastKind(page: Page): Promise<ToastKind> {
    const root = page.getByTestId("toast.root");
    await expect(root).toBeVisible({ timeout: 30_000 });

    const bg = await root.evaluate((el) => window.getComputedStyle(el).backgroundColor ?? "");

    const isSuccess = /rgb\(22,\s*163,\s*74\)/.test(bg);
    const isError = /rgb\(220,\s*38,\s*38\)/.test(bg);

    if (isSuccess) return "success";
    if (isError) return "error";
    return "info";
}

async function waitAuthedProfile(page: Page): Promise<void> {
    await page.getByRole("tab", { name: /profile/i }).click();
    await expect(page.getByTestId("profile.account.logout")).toBeVisible({ timeout: 60_000 });
}

test("[V] vacancies: apply modal submit success (REAL API)",
    async ({ page }) => {
        await uiRegisterCandidate(page, {
            email: "candidate@decomplex-tech.com",
            password: "Password123!",
            firstName: "E2E",
            lastName: "Candidate",
        });

        await waitAuthedProfile(page);

        await page.goto("/");

        await openAnyEligibleVacancyWithApplyModal(page);

        const modal = page.getByTestId("applyModal.root");
        await expect(modal).toBeVisible({ timeout: 30_000 });

        const submit = page.getByTestId("applyModal.submit");
        await expect(submit).toBeVisible({ timeout: 30_000 });

        await submit.click();

        await expect(page.getByTestId("applyModal.errorBox")).toBeVisible({ timeout: 10_000 });
        await expect(modal).toBeVisible({ timeout: 30_000 });

        const cover = page.getByTestId("applyModal.cover");
        await expect(cover).toBeVisible({ timeout: 30_000 });
        await cover.fill("E2E cover letter");

        const fixturePath = path.resolve(process.cwd(), "e2e/fixtures/resume.txt");
        const dataUrl = await toDataUrl(fixturePath, "text/plain");

        const injected: InjectedFile = {
            dataUrl,
            name: "resume.txt",
            type: "text/plain",
        };

        await injectE2EFile(page, injected);

        await page.getByTestId("applyModal.pick").click();
        await pickInjectedResume(page);

        await submit.click();

        await expect(modal).toBeHidden({ timeout: 60_000 });

        const kind = await readToastKind(page);
        expect(kind).toBe("success");

        await expect(page.getByTestId("vacancyDetails.content")).toBeVisible({ timeout: 30_000 });
    },
);