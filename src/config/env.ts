const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
const E2E_BaseUrl = process.env.E2E_BASE_URL;
const E2E_webDistDir = process.env.E2E_WEB_DIST_DIR;

if (!apiBaseUrl) {
  throw new Error("EXPO_PUBLIC_API_BASE_URL is not defined in environment variables");
}

export const env = {
  apiBaseUrl,
  E2E_BaseUrl,
  E2E_webDistDir,
};
