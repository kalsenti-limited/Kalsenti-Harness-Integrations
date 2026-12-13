// Endpoints and OAuth client identity. The backend pins the redirect URI in
// migration 20261125091000_omp_oauth_client_port; changing it here without a
// matching registration makes Kalsenti reject the authorization request.
export const PROVIDER_ID = "kalsenti";
export const SCOPE = "kalsenti.api";
export const CLIENT_ID = process.env.KALSENTI_OAUTH_CLIENT_ID ?? "oa_omp_extension";
export const REDIRECT_URI = "http://127.0.0.1:8787/callback";

const site = (process.env.KALSENTI_SITE ?? "https://kalsenti.ai").replace(/\/+$/, "");
export const GATEWAY_URL = (process.env.KALSENTI_GATEWAY_URL ?? "https://gateway.kalsenti.ai/v1").replace(/\/+$/, "");

export const CATALOG_URL = `${site}/api/models`;
export const AUTHORIZE_URL = `${site}/api/auth/oauth2/authorize`;
export const TOKEN_URL = `${site}/oauth/token`;