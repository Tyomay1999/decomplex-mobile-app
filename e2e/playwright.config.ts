import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.e2e") });

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:4173";
const webDistDir = process.env.E2E_WEB_DIST_DIR ?? "dist";

export default defineConfig({
    testDir: path.resolve(process.cwd(), "e2e/tests"),
    timeout: 60_000,
    expect: { timeout: 12_000 },
    fullyParallel: true,
    retries: process.env.CI ? 2 : 0,
    use: {
        baseURL,
        trace: "retain-on-failure",
        video: "retain-on-failure",
        screenshot: "only-on-failure",
    },
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
    webServer: {
        command: `npx serve -s ${webDistDir} -l 4173`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
    },
});
