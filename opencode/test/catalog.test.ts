import { afterEach, expect, test } from "bun:test";

import { fetchKalsentiModels, toModel } from "../src/catalog";
import { createPkce } from "../src/pkce";

const entry = {
	id: "qwen-4-max",
	name: "Qwen 4 Max",
	inputMicros: 150_000,
	outputMicros: 500_000,
	cacheReadMicros: 20_000,
	cacheWriteMicros: 0,
	context: 1_000_000,
	maxOutputTokens: 262_144,
	modalities: ["text", "image"],
};

test("maps catalog micro-dollars to OpenCode per-million costs", () => {
	const model = toModel(entry);
	expect(model).not.toBeNull();
	expect(String(model?.id)).toBe("qwen-4-max");
	expect(model?.name).toBe("Qwen 4 Max");
	expect(model?.capabilities.input).toEqual(["text", "image"]);
	expect(model?.cost.map((cost) => ({
		input: Number(cost.input),
		output: Number(cost.output),
		read: Number(cost.cache.read),
		write: Number(cost.cache.write),
	}))).toEqual([{ input: 0.15, output: 0.5, read: 0.02, write: 0 }]);
	expect(model?.limit).toEqual({ context: 1_000_000, output: 262_144 });
});

const originalFetch = globalThis.fetch;
afterEach(() => {
	globalThis.fetch = originalFetch;
});

function captureRequest(): () => Headers | undefined {
	let sent: Headers | undefined;
	globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
		sent = new Headers(init?.headers);
		return new Response(JSON.stringify({ models: [entry] }), {
			headers: { "content-type": "application/json" },
		});
	}) as unknown as typeof fetch;
	return () => sent;
}

test("asks as the key's account, so its private and allowed models are listed", async () => {
	const headers = captureRequest();
	await fetchKalsentiModels("kc_test_key");
	expect(headers()?.get("authorization")).toBe("Bearer kc_test_key");
});

test("asks as a signed-out visitor when there is no key", async () => {
	const headers = captureRequest();
	await fetchKalsentiModels(undefined);
	expect(headers()?.has("authorization")).toBe(false);
});

test("omits models without published limits or prices", () => {
	expect(toModel({ ...entry, maxOutputTokens: null })).toBeNull();
	expect(toModel({ ...entry, context: 0 })).toBeNull();
	expect(toModel({ ...entry, outputMicros: Number.NaN })).toBeNull();
});

test("PKCE challenge is the base64url SHA-256 of the verifier", async () => {
	const { verifier, challenge } = await createPkce();
	expect(verifier).toMatch(/^[A-Za-z0-9_-]{64}$/);
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
	expect(challenge).toBe(Buffer.from(digest).toString("base64url"));
});
