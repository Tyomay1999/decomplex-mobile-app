declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_BASE_URL: string;
    E2E_BASE_URL: string;
    E2E_WEB_DIST_DIR: string;
    EXPO_PUBLIC_E2E_MODE?: string;
  }
}
