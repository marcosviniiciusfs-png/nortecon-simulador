/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_META_CONVERSIONS_ENDPOINT?: string;
  readonly VITE_NORTECON_CRM_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
