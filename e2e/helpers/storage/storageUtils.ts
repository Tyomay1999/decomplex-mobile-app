import type { Page } from "@playwright/test";
import { storageKeys } from "./keys";

export async function setSessionStorageTokens(
    page: Page,
    params: { accessToken: string; refreshToken: string; fingerprintHash: string; language: string },
): Promise<void> {
    const { accessToken, refreshToken, fingerprintHash, language } = params;

    await page.addInitScript(
        ({ keys, accessToken, refreshToken, fingerprintHash, language }) => {
            const entries: Array<[string, string]> = [
                [keys.accessToken, accessToken],
                [keys.refreshToken, refreshToken],
                [keys.fingerprintHash, fingerprintHash],
                [keys.language, language],
            ];

            for (const [k, v] of entries) {
                try {
                    localStorage.setItem(k, v);
                } catch {
                    void 0;
                }
                try {
                    sessionStorage.setItem(k, v);
                } catch {
                    void 0;
                }
            }
        },
        { keys: storageKeys, accessToken, refreshToken, fingerprintHash, language },
    );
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

export async function waitTokensInStorage(page: Page): Promise<void> {
    await page.waitForFunction(
        ({ keys }) => {
            try {
                const at = localStorage.getItem(keys.accessToken) ?? "";
                const fp = localStorage.getItem(keys.fingerprintHash) ?? "";
                return at.trim().length > 0 && fp.trim().length > 0;
            } catch {
                return false;
            }
        },
        { keys: storageKeys },
        { timeout: 60_000 },
    );
}