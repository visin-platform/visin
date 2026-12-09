/// <reference types="vite/client" />

/** The release this build was cut from (APP_VERSION at build), or "dev". */
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_AUTH_PUBLIC_URL: string;
  readonly VITE_AUTH_FRONT_URL: string;
  readonly VITE_VISION_FRONT_URL: string;
  readonly VITE_LABEL_FRONT_URL: string;
  readonly VITE_ACCOUNT_FRONT_URL: string;
  readonly VITE_VISION_PUBLIC_URL: string;
  readonly VITE_DATASET_PUBLIC_URL: string;
  readonly VITE_LANDING_FRONT_URL: string;
  readonly VITE_ADMIN_FRONT_URL: string;
  readonly VITE_ADMIN_PUBLIC_URL: string;
  readonly VITE_LABEL_PUBLIC_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
