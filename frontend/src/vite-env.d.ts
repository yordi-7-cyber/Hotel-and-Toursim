/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_ENABLE_ADMIN_LOGIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
