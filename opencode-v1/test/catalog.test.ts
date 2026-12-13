import { expect, test } from "bun:test";

import { fetchKalsentiModels, resetCatalogCache, toModelConfig } from "../src/catalog";
import { mergeProvider } from "../src/provider";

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

test("maps catalog micro-dollars to dollars per million tokens", () => {
	expect(toModelConfig(entry)).toEqual({
		name: "Qwen 4 Max",
		limit: { context: 1_000_000, output: 262_144 },
		cost: { input: 0.15, output: 0.5, cache_read: 0.02, cache_write: 0 },
		modalities: { input: ["text", "image"], output: ["text"] },
		tool_call: true,
		attachment: true,
	});
});

test("omits models without published limits or prices", () => {
	expect(toModelConfig({ ...entry, maxOutputTokens: null })).toBeNull();
	expect(toModelConfig({ ...entry, context: 0 })).toBeNull();
	expect(toModelConfig({ ...entry, outputMicros: Number.NaN })).toBeNull();
});

test("reads the models array into the provider model map", async () => {
	resetCatalogCache();
	const models = await fetchKalsentiModels(async () => Response.json({ models: [entry, { id: "no-limits" }] }));
	expect(Object.keys(models)).toEqual(["qwen-4-max"]);
});

test("asks as the key's account, so its private and allowed models are listed", async () => {
	resetCatalogCache();
	let sent: Headers | undefined;
	await fetchKalsentiModels(async (_input, init) => {
		sent = new Headers(init?.headers);
		return Response.json({ models: [entry] });
	}, "kc_test_key");
	expect(sent?.get("authorization")).toBe("Bearer kc_test_key");
});

test("asks as a signed-out visitor when there is no key", async () => {
	resetCatalogCache();
	let sent: Headers | undefined;
	await fetchKalsentiModels(async (_input, init) => {
		sent = new Headers(init?.headers);
		return Response.json({ models: [entry] });
	}, undefined);
	expect(sent?.has("authorization")).toBe(false);
});

test("a user's provider entry wins field by field", () => {
	const mine = {
		limit: { context: 1, output: 1 },
		cost: { input: 0, output: 0, cache_read: 0, cache_write: 0 },
		modalities: { input: ["text"], output: ["text"] },
		tool_call: true,
		attachment: false,
	};
	const config: Record<string, any> = {
		provider: { kalsenti: { options: { baseURL: "http://127.0.0.1:8090/v1" }, models: { mine } } },
	};
	mergeProvider(config, { "qwen-4-max": { ...mine, name: "Qwen" } });
	const merged = config.provider.kalsenti;
	expect(merged.name).toBe("Kalsenti");
	expect(merged.npm).toBe("@ai-sdk/openai-compatible");
	expect(merged.options.baseURL).toBe("http://127.0.0.1:8090/v1");
	expect(Object.keys(merged.models).sort()).toEqual(["mine", "qwen-4-max"]);
});

test("a disconnected provider is enabled again on the next load", () => {
	const config: Record<string, any> = { disabled_providers: ["kalsenti", "other"] };
	mergeProvider(config, {});
	expect(config.disabled_providers).toEqual(["other"]);
});

test("an environment key is offered to the provider", () => {
	const previous = process.env.KALSENTI_API_KEY;
	process.env.KALSENTI_API_KEY = "env-key";
	try {
		const config: Record<string, any> = {};
		mergeProvider(config, {});
		expect(config.provider.kalsenti.options.apiKey).toBe("env-key");
	} finally {
		if (previous === undefined) delete process.env.KALSENTI_API_KEY;
		else process.env.KALSENTI_API_KEY = previous;
	}
});
