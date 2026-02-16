import { test } from "@playwright/test";
import { uiLogin } from "../helpers/uiAuth";
import { readEnvCreds } from "../helpers/env/creds";
import { openHomeTab } from "../helpers/ui/nav";
import { ensureHomeLoaded, openFirstVacancyDetailsFromHome } from "../helpers/ui/home";

test("[V] vacancies: list -> details (authed) (REAL API)", async ({ page }) => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4100/api";
    const { email, password } = readEnvCreds();

    await uiLogin(page, { email, password, remember: false, apiBaseUrl });

    await openHomeTab(page);

    await ensureHomeLoaded(page);

    await openFirstVacancyDetailsFromHome(page);
});
