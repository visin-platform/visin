/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH_PUBLIC_URL: string;
  readonly VITE_VISION_FRONT_URL: string;
  readonly VITE_ACCOUNT_FRONT_URL: string;
  readonly VITE_AUTH_FRONT_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
