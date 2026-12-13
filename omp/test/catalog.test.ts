import { afterEach, expect, test } from "bun:test";

import { fetchKalsentiModels } from "../src/catalog";

const entry = {
	id: "deepseek-v4-1-flash",
	name: "DeepSeek V4.1 Flash",
	inputMicros: 120_000,
	outputMicros: 500_000,
	cacheReadMicros: 20_000,
	cacheWriteMicros: 0,
	context: 1_000_000,
	maxOutputTokens: 128_000,
	modalities: ["text", "image"],
};

const originalFetch = globalThis.fetch;
afterEach(() => {
	globalThis.fetch = originalFetch;
});

function serveCatalog(body: unknown, status = 200): { requested: () => string; headers: () => Headers | undefined } {
	let requested = "";
	let sent: Headers | undefined;
	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		requested = String(input);
		sent = new Headers(init?.headers);
		return new Response(JSON.stringify(body), {
			status,
			headers: { "content-type": "application/json" },
		});
	}) as unknown as typeof fetch;
	return { requested: () => requested, headers: () => sent };
}

test("maps catalog prices to dollars per million tokens and keeps published limits", async () => {
	const catalog = serveCatalog({ models: [entry] });

	const models = await fetchKalsentiModels();

	expect(catalog.requested()).toBe("https://kalsenti.ai/api/models");
	expect(models).toEqual([
		{
			id: "deepseek-v4-1-flash",
			name: "DeepSeek V4.1 Flash",
			input: ["text", "image"],
			cost: { input: 0.12, output: 0.5, cacheRead: 0.02, cacheWrite: 0 },
			contextWindow: 1_000_000,
			maxTokens: 128_000,
		},
	]);
});

test("asks as the key's account, so its private and allowed models are listed", async () => {
	const catalog = serveCatalog({ models: [entry] });

	await fetchKalsentiModels("kc_test_key");

	expect(catalog.headers()?.get("authorization")).toBe("Bearer kc_test_key");
});

test("asks as a signed-out visitor when there is no key", async () => {
	const catalog = serveCatalog({ models: [entry] });

	await fetchKalsentiModels();

	expect(catalog.headers()?.has("authorization")).toBe(false);
});

test("omits models without published limits instead of inventing them", async () => {
	serveCatalog({
		models: [
			{ ...entry, id: "no-context", context: null },
			{ ...entry, id: "no-output", maxOutputTokens: 0 },
			{ ...entry, id: "bad-price", inputMicros: null },
			entry,
		],
	});

	const models = await fetchKalsentiModels();

	expect(models.map((model) => model.id)).toEqual(["deepseek-v4-1-flash"]);
});

test("text-only models do not claim image input", async () => {
	serveCatalog({ models: [{ ...entry, modalities: ["text"] }] });

	const models = await fetchKalsentiModels();

	expect(models[0].input).toEqual(["text"]);
});

test("fails loudly when the catalog is unavailable or malformed", async () => {
	serveCatalog({ error: "unavailable" }, 503);
	await expect(fetchKalsentiModels()).rejects.toThrow("503");

	serveCatalog({ notModels: [] });
	await expect(fetchKalsentiModels()).rejects.toThrow("no models array");
});