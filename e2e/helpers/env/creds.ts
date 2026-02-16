export type E2ECreds = { email: string; password: string };

export function readEnvCreds(): E2ECreds {
    const email = process.env.E2E_USER_EMAIL ?? "";
    const password = process.env.E2E_USER_PASSWORD ?? "";

    if (!email || !password) {
        throw new Error("Missing E2E_USER_EMAIL or E2E_USER_PASSWORD.");
    }

    return { email, password };
}