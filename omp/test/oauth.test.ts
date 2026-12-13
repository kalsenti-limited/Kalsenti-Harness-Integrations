import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import type { OAuthLoginCallbacks } from "@oh-my-pi/pi-ai/oauth/types";

import { loginKalsenti } from "../src/oauth";

// The exact URI registered for oa_omp_extension in the backend migration
// 20261125091000_omp_oauth_client_port; Kalsenti matches it byte for byte.
const REGISTERED_REDIRECT = "http://127.0.0.1:8787/callback";

const originalFetch = globalThis.fetch;

type TokenRequest = { body: Record<string, unknown>; url: string };

/**
 * Stands in for Kalsenti's token endpoint and drives the browser side of the
 * flow: once the authorize URL is published, it redirects the loopback
 * callback the way the consent page would.
 */
function stubKalsenti(options: { tokenResponse?: () => Response } = {}) {
	const tokenRequests: TokenRequest[] = [];
	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = String(input);
		if (url.endsWith("/oauth/token")) {
			tokenRequests.push({ url, body: JSON.parse(String(init?.body)) as Record<string, unknown> });
			return (
				options.tokenResponse?.() ??
				new Response(JSON.stringify({ api_key: "sk-kalsenti-test-key" }), {
					status: 200,
					headers: { "content-type": "application/json" },
				})
			);
		}
		return originalFetch(input as string, init);
	}) as unknown as typeof fetch;
	return tokenRequests;
}

async function redirectCallback(authorizeUrl: URL, overrides: Record<string, string> = {}) {
	const callback = new URL(REGISTERED_REDIRECT);
	callback.searchParams.set("code", "test-auth-code");
	callback.searchParams.set("state", authorizeUrl.searchParams.get("state") ?? "");
	for (const [key, value] of Object.entries(overrides)) callback.searchParams.set(key, value);
	await originalFetch(callback.toString());
}

test("login exchanges a PKCE-verified code for the API key", async () => {
	let authorizeUrl: URL | undefined;
	const tokenRequests = stubKalsenti();
	try {
		const key = await loginKalsenti({
			onAuth: ({ url }) => {
				authorizeUrl = new URL(url);
				void redirectCallback(authorizeUrl);
			},
			onPrompt: async () => "",
		} as OAuthLoginCallbacks);
		expect(key).toBe("sk-kalsenti-test-key");
	} finally {
		globalThis.fetch = originalFetch;
	}

	const url = authorizeUrl!;
	expect(url.origin + url.pathname).toBe("https://kalsenti.ai/api/auth/oauth2/authorize");
	expect(url.searchParams.get("response_type")).toBe("code");
	expect(url.searchParams.get("client_id")).toBe("oa_omp_extension");
	expect(url.searchParams.get("redirect_uri")).toBe(REGISTERED_REDIRECT);
	expect(url.searchParams.get("scope")).toBe("kalsenti.api");
	expect(url.searchParams.get("code_challenge_method")).toBe("S256");
	expect(url.searchParams.get("state")).toBeTruthy();

	expect(tokenRequests).toHaveLength(1);
	const body = tokenRequests[0].body;
	expect(body.grant_type).toBe("authorization_code");
	expect(body.code).toBe("test-auth-code");
	expect(body.redirect_uri).toBe(REGISTERED_REDIRECT);
	const verifier = String(body.code_verifier);
	const expectedChallenge = createHash("sha256").update(verifier).digest("base64url");
	expect(url.searchParams.get("code_challenge")).toBe(expectedChallenge);
});

test("a callback with a foreign state never reaches the token exchange", async () => {
	const tokenRequests = stubKalsenti();
	const controller = new AbortController();
	try {
		const login = loginKalsenti({
			onAuth: ({ url }) => {
				const authorizeUrl = new URL(url);
				void redirectCallback(authorizeUrl, { state: "forged-state" }).then(() => controller.abort());
			},
			onPrompt: async () => "",
			signal: controller.signal,
		} as OAuthLoginCallbacks);
		await expect(login).rejects.toThrow();
		expect(tokenRequests).toHaveLength(0);
	} finally {
		globalThis.fetch = originalFetch;
	}
});

test("a denied consent surfaces the provider's error", async () => {
	stubKalsenti();
	try {
		const login = loginKalsenti({
			onAuth: ({ url }) => {
				const authorizeUrl = new URL(url);
				void redirectCallback(authorizeUrl, { error: "access_denied", error_description: "User declined" });
			},
			onPrompt: async () => "",
		} as OAuthLoginCallbacks);
		await expect(login).rejects.toThrow("User declined");
	} finally {
		globalThis.fetch = originalFetch;
	}
});

test("a token endpoint failure surfaces its reason", async () => {
	stubKalsenti({
		tokenResponse: () =>
			new Response(JSON.stringify({ error: "invalid_grant", error_description: "Code already used" }), {
				status: 400,
				headers: { "content-type": "application/json" },
			}),
	});
	try {
		const login = loginKalsenti({
			onAuth: ({ url }) => {
				void redirectCallback(new URL(url));
			},
			onPrompt: async () => "",
		} as OAuthLoginCallbacks);
		await expect(login).rejects.toThrow("Code already used");
	} finally {
		globalThis.fetch = originalFetch;
	}
});

test("a token response without an API key is rejected, not stored", async () => {
	stubKalsenti({
		tokenResponse: () =>
			new Response(JSON.stringify({ access_token: "not-an-api-key" }), {
				status: 200,
				headers: { "content-type": "application/json" },
			}),
	});
	try {
		const login = loginKalsenti({
			onAuth: ({ url }) => {
				void redirectCallback(new URL(url));
			},
			onPrompt: async () => "",
		} as OAuthLoginCallbacks);
		await expect(login).rejects.toThrow("no API key");
	} finally {
		globalThis.fetch = originalFetch;
	}
});

test("a busy callback port fails immediately instead of binding a random one", async () => {
	const blocker = Bun.serve({ hostname: "127.0.0.1", port: 8787, fetch: () => new Response("busy") });
	stubKalsenti();
	let published = false;
	try {
		const login = loginKalsenti({
			onAuth: () => {
				published = true;
			},
			onPrompt: async () => "",
		} as OAuthLoginCallbacks);
		await expect(login).rejects.toThrow("8787");
		expect(published).toBe(false);
	} finally {
		globalThis.fetch = originalFetch;
		blocker.stop(true);
	}
});