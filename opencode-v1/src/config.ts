export const PROVIDER_ID = "kalsenti";
export const METHOD_ID = "browser";
export const CLIENT_ID = process.env.KALSENTI_OPENCODE_CLIENT_ID ?? "oa_opencode";
export const REDIRECT_URI = "http://127.0.0.1:8788/callback";
export const SCOPE = "kalsenti.api";

const site = (process.env.KALSENTI_SITE ?? "https://kalsenti.ai").replace(/\/+$/, "");

export const CATALOG_URL = (process.env.KALSENTI_CATALOG_URL ?? `${site}/api/models`).replace(/\/+$/, "");
export const GATEWAY_URL = (process.env.KALSENTI_GATEWAY_URL ?? "https://gateway.kalsenti.ai/v1").replace(/\/+$/, "");
export const AUTHORIZE_URL = `${site}/api/auth/oauth2/authorize`;
export const TOKEN_URL = `${site}/oauth/token`;
