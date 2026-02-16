export type FulfillPayload = {
    status: number;
    contentType?: string;
    headers?: Record<string, string>;
    body?: string;
};

export function jsonResponse(status: number, body: unknown): FulfillPayload {
    return {
        status,
        contentType: "application/json",
        headers: { "access-control-allow-origin": "*" },
        body: JSON.stringify(body),
    };
}

export function corsPreflight(): FulfillPayload {
    return {
        status: 204,
        headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
            "access-control-allow-headers": "content-type,authorization,accept-language,x-client-fingerprint",
        },
    };
}

export function safeJsonParse(value: string): unknown {
    try {
        return JSON.parse(value) as unknown;
    } catch {
        return null;
    }
}
