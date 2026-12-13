import { createServer } from "node:http";

import { AUTHORIZE_URL, CLIENT_ID, REDIRECT_URI, SCOPE, TOKEN_URL } from "./config";
import { createPkce, randomToken, type Pkce } from "./pkce";

const CALLBACK_TIMEOUT_MS = 5 * 60_000;
const TOKEN_TIMEOUT_MS = 30_000;

type CallbackResult = { code: string; state: string };

function html(message: string): string {
	return `<!doctype html><meta charset="utf-8"><title>Kalsenti</title>
<body style="font:16px system-ui;max-width:36rem;margin:4rem auto;padding:0 1rem">
<h1>Kalsenti</h1><p>${message}</p></body>`;
}

function parseCallback(raw: string): CallbackResult & { error?: string } {
	const url = new URL(raw, REDIRECT_URI);
	return {
		code: url.searchParams.get("code") ?? "",
		state: url.searchParams.get("state") ?? "",
		error: url.searchParams.get("error_description") ?? url.searchParams.get("error") ?? undefined,
	};
}

/**
 * The loopback listener the authorization code comes back to. It answers the browser with a finished page and settles
 * the promise the caller awaits; the port is fixed because Kalsenti matches redirect URIs exactly.
 */
function startCallbackServer(expectedState: string) {
	let settle: (value: CallbackResult) => void = () => {};
	let fail: (error: Error) => void = () => {};
	const result = new Promise<CallbackResult>((resolve, reject) => {
		settle = resolve;
		fail = reject;
	});

	let done = false;
	const finish = (fn: () => void) => {
		if (done) return;
		done = true;
		clearTimeout(timer);
		if (server.listening) server.close();
		fn();
	};

	const callbackUrl = new URL(REDIRECT_URI);
	const callbackPath = callbackUrl.pathname;

	const server = createServer((request, response) => {
		if (request.method !== "GET" || !request.url) {
			response.writeHead(405).end();
			return;
		}
		const requestUrl = new URL(request.url, REDIRECT_URI);
		if (requestUrl.pathname !== callbackPath) {
			response.writeHead(404).end();
			return;
		}
		const parsed = parseCallback(request.url);
		if (parsed.error) {
			response.writeHead(400, { "content-type": "text/html; charset=utf-8" }).end(html("Sign-in was denied."));
			// Only fail on denials carrying our state nonce; ignore forged local requests.
			if (parsed.state === expectedState) {
				finish(() => fail(new Error(parsed.error)));
			}
			return;
		}
		if (!parsed.code || parsed.state !== expectedState) {
			response.writeHead(400, { "content-type": "text/html; charset=utf-8" }).end(html("Invalid sign-in callback."));
			return;
		}
		response
			.writeHead(200, { "content-type": "text/html; charset=utf-8" })
			.end(html("Signed in. You can close this tab and return to OpenCode."));
		finish(() => settle(parsed));
	});

	const timer = setTimeout(() => {
		finish(() => fail(new Error("Kalsenti sign-in timed out.")));
	}, CALLBACK_TIMEOUT_MS);

	const ready = new Promise<void>((resolve, reject) => {
		server.once("error", (error) => reject(error));
		server.listen(Number(new URL(REDIRECT_URI).port), new URL(REDIRECT_URI).hostname, () => resolve());
	});

	return {
		result,
		ready,
		close: () => finish(() => fail(new Error("Kalsenti sign-in was cancelled."))),
	};
}

async function exchange(code: string, verifier: string): Promise<string> {
	const response = await fetch(TOKEN_URL, {
		method: "POST",
		headers: { "content-type": "application/json", accept: "application/json" },
		body: JSON.stringify({
			grant_type: "authorization_code",
			client_id: CLIENT_ID,
			code,
			redirect_uri: REDIRECT_URI,
			code_verifier: verifier,
			scope: SCOPE,
		}),
		signal: AbortSignal.timeout(TOKEN_TIMEOUT_MS),
	});
	const body = (await response.json().catch(() => null)) as {
		api_key?: unknown;
		error?: unknown;
		error_description?: unknown;
	} | null;
	if (!response.ok) {
		const reason = body?.error_description ?? body?.error ?? `HTTP ${response.status}`;
		throw new Error(`Kalsenti token exchange failed: ${String(reason)}`);
	}
	if (typeof body?.api_key !== "string" || body.api_key.length === 0) {
		throw new Error("Kalsenti token response had no API key");
	}
	return body.api_key;
}

export type AuthMethod = {
	type: "oauth";
	label: string;
	authorize(inputs?: Record<string, string>): Promise<{
		method: "auto";
		url: string;
		instructions: string;
		callback(): Promise<{ type: "success"; key: string } | { type: "failed" }>;
	}>;
};

/** The browser PKCE flow `opencode auth login` and the desktop provider connect screen run. */
export function createAuth(): { provider: string; methods: AuthMethod[] } {
	return {
		provider: "kalsenti",
		methods: [
			{
				type: "oauth",
				label: "Sign in with Kalsenti",
				async authorize() {
					const pkce: Pkce = await createPkce();
					const state = randomToken();
					const callback = startCallbackServer(state);
					try {
						await callback.ready;
					} catch (error) {
						const message = error instanceof Error ? error.message : String(error);
						callback.close();
						void callback.result.catch(() => {});
						throw new Error(`Kalsenti could not listen on ${REDIRECT_URI}: ${message}`);
					}

					const url = new URL(AUTHORIZE_URL);
					url.searchParams.set("response_type", "code");
					url.searchParams.set("client_id", CLIENT_ID);
					url.searchParams.set("redirect_uri", REDIRECT_URI);
					url.searchParams.set("scope", SCOPE);
					url.searchParams.set("prompt", "consent");
					url.searchParams.set("state", state);
					url.searchParams.set("code_challenge", pkce.challenge);
					url.searchParams.set("code_challenge_method", "S256");

					return {
						method: "auto" as const,
						url: url.toString(),
						instructions: "Approve the Kalsenti key in your browser.",
						async callback() {
							try {
								const { code } = await callback.result;
								return { type: "success" as const, key: await exchange(code, pkce.verifier) };
							} catch (error) {
								console.warn(`[kalsenti] sign-in failed: ${error instanceof Error ? error.message : String(error)}`);
								return { type: "failed" as const };
							}
						},
					};
				},
			},
		],
	};
}
