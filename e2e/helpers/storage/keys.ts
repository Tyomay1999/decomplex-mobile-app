export type StorageKeys = {
    accessToken: string;
    refreshToken: string;
    fingerprintHash: string;
    language: string;
};

export const storageKeys: StorageKeys = {
    accessToken: "decomplex.accessToken",
    refreshToken: "decomplex.refreshToken",
    fingerprintHash: "decomplex.fingerprintHash",
    language: "decomplex.language",
};
