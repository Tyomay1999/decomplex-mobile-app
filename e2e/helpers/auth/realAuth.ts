
import type { Page } from "@playwright/test";
import { withApi } from "../api/url";
import { setSessionStorageTokens } from "../storage/storageUtils";

export type ApiResponse<T> = { success: boolean; data: T };

type UserDto = {
    id: string;
    email: string;
    language: "en" | "ru" | "hy";
    userType?: string;
    role?: string;
};

type LoginDataDto = {
    accessToken: string;
    refreshToken?: string | null;
    fingerprintHash: string;
    user?: UserDto;
};

type LoginResponseDto = ApiResponse<LoginDataDto>;

export async function realLoginAndPersist(page: Page, apiBaseUrl: string): Promise<void> {
    const email = process.env.E2E_USER_EMAIL ?? "";
    const password = process.env.E2E_USER_PASSWORD ?? "";

    if (!email || !password) {
        throw new Error("REAL API mode requires E2E_USER_EMAIL and E2E_USER_PASSWORD env vars.");
    }

    const loginUrl = withApi(apiBaseUrl, "/auth/login");

    const resp = await page.request.post(loginUrl, {
        data: { email, password },
        headers: {
            "content-type": "application/json",
            "accept-language": "en",
            "x-client-fingerprint": "e2e-fp",
        },
    });

    if (!resp.ok()) {
        const text = await resp.text();
        throw new Error(`Login failed: ${resp.status()} ${text}`);
    }

    const json = (await resp.json()) as LoginResponseDto;

    if (!json?.success || !json?.data?.accessToken || !json?.data?.fingerprintHash) {
        throw new Error(`Unexpected login response: ${JSON.stringify(json)}`);
    }

    await setSessionStorageTokens(page, {
        accessToken: json.data.accessToken,
        refreshToken: json.data.refreshToken ?? "",
        fingerprintHash: json.data.fingerprintHash,
        language: "en",
    });
}