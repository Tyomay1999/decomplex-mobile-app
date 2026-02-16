export {};

declare global {
  type ReactNativeFormDataFile = {
    uri: string;
    name: string;
    type: string;
  };

  interface Window {
    __E2E_FILE__?: {
      name: string;
      type: string;
      dataUrl: string;
    };
  }

  interface FormData {
    append(name: string, value: string | Blob | File | ReactNativeFormDataFile): void;
    append(
      name: string,
      value: string | Blob | File | ReactNativeFormDataFile,
      fileName?: string,
    ): void;
  }
}
