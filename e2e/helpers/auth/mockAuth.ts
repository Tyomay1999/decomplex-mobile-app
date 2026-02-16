import type { Page, Route } from "@playwright/test";
import { apiPattern } from "../api/url";
import { corsPreflight, jsonResponse, safeJsonParse } from "../api/routeUtils";
import { setSessionStorageTokens, clearSession } from "../storage/storageUtils";
import {ApiResponse} from "./realAuth";

type UserDto = {
    id: string;
    email: string;
    language: "en" | "ru" | "hy";
    userType?: string;
    role?: string;
};

type MeResponseDto = ApiResponse<{ user: UserDto }>;

type LogoutArgs = { refreshToken: string };

export async function mockRedirectToLoginOnFirst401(page: Page, apiBaseUrl: string): Promise<void> {
    const pattern = apiPattern(apiBaseUrl);

    await clearSession(page);

    let unauthorizedInjected = false;

    await page.route(pattern, async (route: Route) => {
        const req = route.request();
        const method = req.method();

        if (method === "OPTIONS") {
            await route.fulfill(corsPreflight());
            return;
        }

        if (!unauthorizedInjected) {
            unauthorizedInjected = true;
            await route.fulfill(jsonResponse(401, { success: false, message: "Unauthorized" }));
            return;
        }

        await route.continue();
    });
}

export async function mockAuthedSessionForProfile(page: Page, apiBaseUrl: string): Promise<{ refreshToken: string }> {
    const refreshToken = "refresh-token";

    const meResponse: MeResponseDto = {
        success: true,
        data: {
            user: {
                id: "u1",
                email: "user@decomplex.io",
                language: "en",
                userType: "candidate",
                role: "candidate",
            },
        },
    };

    await setSessionStorageTokens(page, {
        accessToken: "access-token",
        refreshToken,
        fingerprintHash: "fp",
        language: "en",
    });

    const pattern = apiPattern(apiBaseUrl);

    let logoutCount = 0;
    let isLoggedOut = false;

    await page.route(pattern, async (route: Route) => {
        const request = route.request();
        const url = request.url();
        const method = request.method();

        if (method === "OPTIONS") {
            await route.fulfill(corsPreflight());
            return;
        }

        if (method === "GET" && /\/auth\/me$/.test(url)) {
            if (isLoggedOut) {
                await route.fulfill(jsonResponse(401, { success: false, message: "Unauthorized" }));
                return;
            }
            await route.fulfill(jsonResponse(200, meResponse));
            return;
        }

        if (method === "PATCH" && /\/auth\/logout$/.test(url)) {
            const raw = request.postData() ?? "";
            const parsed = safeJsonParse(raw);
            const body = typeof parsed === "object" && parsed !== null ? (parsed as Partial<LogoutArgs>) : {};
            const gotRefreshToken = typeof body.refreshToken === "string" ? body.refreshToken : "";

            if (gotRefreshToken !== refreshToken) {
                await route.fulfill(jsonResponse(400, { success: false, message: "Invalid refreshToken" }));
                return;
            }

            logoutCount += 1;
            isLoggedOut = true;
            await route.fulfill(jsonResponse(200, { success: true, data: {} }));
            return;
        }

        await route.fulfill(jsonResponse(404, { success: false, message: "Not mocked in test" }));
    });

    (page as unknown as { __logoutCount?: () => number }).__logoutCount = () => logoutCount;

    return { refreshToken };
}
