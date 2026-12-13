import { createServer, type Server } from "node:http";
import type { OAuthLoginCallbacks } from "@oh-my-pi/pi-ai/oauth/types";

import { AUTHORIZE_URL, CLIENT_ID, REDIRECT_URI, SCOPE, TOKEN_URL } from "./config";

const CALLBACK_TIMEOUT_MS = 5 * 60_000;
const TOKEN_TIMEOUT_MS = 30_000;
const LAUNCH_PATH = "/launch";

type CallbackResult = { code: string; state: string };

function base64url(bytes: Uint8Array): string {
	return Buffer.from(bytes).toString("base64url");
}

function randomHex(bytes = 16): string {
	return Buffer.from(crypto.getRandomValues(new Uint8Array(bytes))).toString("hex");
}

async function generatePkce(): Promise<{ verifier: string; challenge: string }> {
	const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
	return { verifier, challenge: base64url(new Uint8Array(digest)) };
}

function html(message: string): string {
	return `<!doctype html><meta charset="utf-8"><title>Kalsenti</title>
<body style="font:16px system-ui;max-width:36rem;margin:4rem auto;padding:0 1rem">
<h1>Kalsenti</h1><p>${message}</p></body>`;
}

function parseManualInput(input: string): { code?: string; state?: string } {
	const value = input.trim();
	if (!value) return {};
	try {
		const url = new URL(value);
		return {
			code: url.searchParams.get("code") ?? undefined,
			state: url.searchParams.get("state") ?? undefined,
		};
	} catch {
		// Not a full URL; check query string or raw code#state below.
	}
	if (value.includes("code=")) {
		const params = new URLSearchParams(value.replace(/^[?#]/, ""));
		return {
			code: params.get("code") ?? undefined,
			state: params.get("state") ?? undefined,
		};
	}
	const [code, state] = value.split("#", 2);
	return { code, state };
}

/**
 * Self-contained PKCE OAuth flow for Oh My Pi with zero runtime dependencies.
 * The loopback port is fixed because Kalsenti matches redirect URIs exactly.
 */
export async function loginKalsenti(callbacks: OAuthLoginCallbacks): Promise<string> {
	const throwIfCancelled = () => {
		if (callbacks.signal?.aborted) {
			throw new Error(`OAuth login cancelled: ${String(callbacks.signal.reason ?? "aborted")}`);
		}
	};
	throwIfCancelled();

	const redirect = new URL(REDIRECT_URI);
	const port = Number(redirect.port);
	const hostname = redirect.hostname;
	const callbackPath = redirect.pathname;
	const state = randomHex(16);

	let pendingAuthUrl: string | undefined;
	let resolveCallback: ((result: CallbackResult) => void) | undefined;
	let rejectCallback: ((error: Error) => void) | undefined;

	const callbackPromise = new Promise<CallbackResult>((resolve, reject) => {
		resolveCallback = resolve;
		rejectCallback = reject;
	});

	const server: Server = createServer((request, response) => {
		if (request.method !== "GET" || !request.url) {
			response.writeHead(405).end();
			return;
		}
		const url = new URL(request.url, REDIRECT_URI);
		if (url.pathname === LAUNCH_PATH && callbackPath !== LAUNCH_PATH) {
			if (!pendingAuthUrl) {
				response.writeHead(503).end("OAuth launch URL is no longer active");
				return;
			}
			response.writeHead(302, { location: pendingAuthUrl }).end();
			return;
		}
		if (url.pathname !== callbackPath) {
			response.writeHead(404).end("Not Found");
			return;
		}

		const code = url.searchParams.get("code") ?? "";
		const returnedState = url.searchParams.get("state") ?? "";
		const error = url.searchParams.get("error") ?? "";
		const errorDescription = url.searchParams.get("error_description") || error;

		if (error) {
			response.writeHead(400, { "content-type": "text/html; charset=utf-8" }).end(html("Sign-in was denied."));
			// Only fail on denials carrying our state nonce; ignore forged local requests.
			if (returnedState === state) {
				const reject = rejectCallback;
				resolveCallback = undefined;
				rejectCallback = undefined;
				queueMicrotask(() => reject?.(new Error(`Authorization failed: ${errorDescription}`)));
			}
			return;
		}

		if (!code || returnedState !== state) {
			response.writeHead(400, { "content-type": "text/html; charset=utf-8" }).end(html("Invalid sign-in callback."));
			return;
		}

		response
			.writeHead(200, { "content-type": "text/html; charset=utf-8" })
			.end(html("Signed in. You can close this tab and return to Oh My Pi."));
		const resolve = resolveCallback;
		resolveCallback = undefined;
		rejectCallback = undefined;
		queueMicrotask(() => resolve?.({ code, state: returnedState }));
	});

	try {
		await new Promise<void>((resolve, reject) => {
			server.once("error", reject);
			server.listen(port, hostname, () => {
				server.off("error", reject);
				resolve();
			});
		});
	} catch (cause) {
		server.close();
		void callbackPromise.catch(() => {});
		throw new Error(
			`OAuth callback port ${port} is in use, but Kalsenti requires ${REDIRECT_URI}. Free port ${port} and retry.`,
			{ cause },
		);
	}

	const settled = new AbortController();
	const timeoutSignal = AbortSignal.timeout(CALLBACK_TIMEOUT_MS);
	const waitSignals = callbacks.signal
		? [callbacks.signal, timeoutSignal, settled.signal]
		: [timeoutSignal, settled.signal];
	const waitSignal = AbortSignal.any(waitSignals);

	const onAbort = () => {
		const reject = rejectCallback;
		resolveCallback = undefined;
		rejectCallback = undefined;
		reject?.(new Error(`OAuth callback cancelled: ${String(waitSignal.reason ?? "timeout")}`));
	};
	waitSignal.addEventListener("abort", onAbort, { once: true });

	try {
		throwIfCancelled();
		const { verifier, challenge } = await generatePkce();
		throwIfCancelled();

		const authUrl = new URL(AUTHORIZE_URL);
		authUrl.searchParams.set("response_type", "code");
		authUrl.searchParams.set("client_id", CLIENT_ID);
		authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
		authUrl.searchParams.set("scope", SCOPE);
		authUrl.searchParams.set("prompt", "consent");
		authUrl.searchParams.set("state", state);
		authUrl.searchParams.set("code_challenge", challenge);
		authUrl.searchParams.set("code_challenge_method", "S256");

		pendingAuthUrl = authUrl.toString();
		const launchUrl = callbackPath !== LAUNCH_PATH ? `http://${hostname}:${port}${LAUNCH_PATH}` : undefined;
		callbacks.onAuth({
			url: pendingAuthUrl,
			launchUrl,
			instructions: "Approve the Kalsenti key in your browser.",
		});
		throwIfCancelled();
		callbacks.onProgress?.("Waiting for browser authentication...");
		throwIfCancelled();

		const candidates: Promise<CallbackResult>[] = [callbackPromise];
		if (callbacks.onManualCodeInput) {
			const requestManualInput = callbacks.onManualCodeInput;
			candidates.push(
				(async (): Promise<CallbackResult> => {
					while (true) {
						const result = await Promise.race([
							callbackPromise,
							requestManualInput(waitSignal).then((input): CallbackResult | null => {
								const parsed = parseManualInput(input);
								if (!parsed.code) return null;
								if (parsed.state && parsed.state !== state) return null;
								return { code: parsed.code, state: parsed.state ?? "" };
							}),
						]);
						if (result) return result;
					}
				})(),
			);
		}

		const { code } = await Promise.race(candidates);
		throwIfCancelled();
		callbacks.onProgress?.("Exchanging authorization code for API key...");

		const fetchImpl = callbacks.fetch ?? fetch;
		const tokenTimeout = AbortSignal.timeout(TOKEN_TIMEOUT_MS);
		const tokenSignal = callbacks.signal ? AbortSignal.any([callbacks.signal, tokenTimeout]) : tokenTimeout;
		const response = await fetchImpl(TOKEN_URL, {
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
			signal: tokenSignal,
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
	} finally {
		pendingAuthUrl = undefined;
		waitSignal.removeEventListener("abort", onAbort);
		settled.abort("OAuth login finished");
		if (server.listening) server.close();
	}
}
