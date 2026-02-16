export type RoutePattern = string | RegExp;

export function escapeRegex(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function withApi(baseUrl: string, path: string): string {
    const trimmed = baseUrl.replace(/\/+$/, "");
    const p = path.startsWith("/") ? path : `/${path}`;
    return `${trimmed}${p}`;
}

export function apiPattern(baseUrl: string): RoutePattern {
    const safe = escapeRegex(baseUrl.replace(/\/+$/, ""));
    return new RegExp(`^${safe}/`);
}