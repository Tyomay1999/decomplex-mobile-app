import { test, expect } from "@playwright/test";
import type { Response, Route } from "@playwright/test";
import { apiPattern } from "../helpers/api/url";
import { corsPreflight, jsonResponse } from "../helpers/api/routeUtils";
import type { ApiResponse } from "../helpers/auth/realAuth";

type VacancyListItem = {
    id: string;
    title: string;
    companyId: string;
    jobType: string;
    createdAt: string;
    description: string | null;
    location: string | null;
    salaryFrom: number | null;
    salaryTo: number | null;
};

type ListVacanciesResponseDto = ApiResponse<{
    vacancies: VacancyListItem[];
    nextCursor: string | null;
}>;

function isVacanciesListRequest(resp: Response): boolean {
    if (resp.request().method() !== "GET") return false;

    try {
        const u = new URL(resp.url());
        return u.pathname.endsWith("/vacancies");
    } catch {
        return /\/vacancies(\?.*)?$/.test(resp.url());
    }
}

test("[N] network: inline error state -> retry recovers", async ({ page }) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";
    const pattern = apiPattern(apiBaseUrl);

    const vacancyId = "vac_1";
    const createdAt = new Date().toISOString();

    const okListResponse: ListVacanciesResponseDto = {
        success: true,
        data: {
            vacancies: [
                {
                    id: vacancyId,
                    title: "Frontend Developer",
                    companyId: "company_1",
                    jobType: "full_time",
                    createdAt,
                    description: "Build mobile UI with React Native.",
                    location: "Yerevan",
                    salaryFrom: 1000,
                    salaryTo: 2000,
                },
            ],
            nextCursor: null,
        },
    };

    let listCalls = 0;

    await page.route(pattern, async (route: Route) => {
        const req = route.request();
        const method = req.method();

        if (method === "OPTIONS") {
            await route.fulfill(corsPreflight());
            return;
        }

        if (method === "GET") {
            try {
                const u = new URL(req.url());
                if (u.pathname.endsWith("/vacancies")) {
                    listCalls += 1;

                    if (listCalls === 1) {
                        await route.fulfill(jsonResponse(500, { success: false, message: "Network error simulated" }));
                        return;
                    }

                    await route.fulfill(jsonResponse(200, okListResponse));
                    return;
                }
            } catch {
                if (/\/vacancies(\?.*)?$/.test(req.url())) {
                    listCalls += 1;

                    if (listCalls === 1) {
                        await route.fulfill(jsonResponse(500, { success: false, message: "Network error simulated" }));
                        return;
                    }

                    await route.fulfill(jsonResponse(200, okListResponse));
                    return;
                }
            }
        }

        await route.fulfill(jsonResponse(404, { success: false, message: "Not mocked in test" }));
    });

    const firstVacanciesResp = page.waitForResponse((r) => isVacanciesListRequest(r), { timeout: 60_000 });

    await page.goto("/");

    await firstVacanciesResp;

    await expect(page.getByTestId("home.inlineState")).toBeVisible({ timeout: 60_000 });
    const retry = page.getByTestId("home.retry");
    await expect(retry).toBeVisible({ timeout: 60_000 });
    await expect(retry).toBeEnabled({ timeout: 60_000 });

    const secondVacanciesResp = page.waitForResponse((r) => isVacanciesListRequest(r), { timeout: 60_000 });

    await retry.click({ force: true });
    await secondVacanciesResp;

    await expect(page.getByTestId("home.list")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId(`home.vacancy.${vacancyId}`)).toBeVisible({ timeout: 60_000 });

    await expect
        .poll(() => listCalls, { timeout: 60_000, intervals: [200, 400, 800, 1200] })
        .toBeGreaterThanOrEqual(2);
});
