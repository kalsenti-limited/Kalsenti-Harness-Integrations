import type { ProviderModelConfig } from "@oh-my-pi/pi-coding-agent";

import { CATALOG_URL } from "./config";

/** One entry of the public catalog at `/api/models`; prices are micro-dollars per million tokens. */
type CatalogEntry = {
	id: string;
	name: string;
	inputMicros: number;
	outputMicros: number;
	cacheReadMicros: number;
	cacheWriteMicros: number;
	context: number | null;
	maxOutputTokens: number | null;
	modalities?: string[];
};

function toModel(entry: CatalogEntry): ProviderModelConfig | null {
	const prices = [entry.inputMicros, entry.outputMicros, entry.cacheReadMicros, entry.cacheWriteMicros];
	if (prices.some((micros) => !Number.isFinite(micros))) return null;
	// A model without published limits is omitted, never given invented ones.
	const { context, maxOutputTokens } = entry;
	if (typeof context !== "number" || context <= 0) return null;
	if (typeof maxOutputTokens !== "number" || maxOutputTokens <= 0) return null;

	const [input, output, cacheRead, cacheWrite] = prices.map((micros) => micros / 1_000_000);
	return {
		id: entry.id,
		name: entry.name || entry.id,
		input: entry.modalities?.includes("image") ? ["text", "image"] : ["text"],
		cost: { input, output, cacheRead, cacheWrite },
		contextWindow: context,
		maxTokens: maxOutputTokens,
	};
}

export async function fetchKalsentiModels(apiKey?: string): Promise<ProviderModelConfig[]> {
	const response = await fetch(CATALOG_URL, {
		headers: {
			accept: "application/json",
			// The key answers as the account behind it: models it may use privately, and only the ones the key itself may
			// call. Without one the list is the public catalog, as a signed-out visitor sees it.
			...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
		},
		signal: AbortSignal.timeout(10_000),
	});
	if (!response.ok) throw new Error(`Kalsenti catalog returned ${response.status}`);
	const body = (await response.json()) as { models?: unknown };
	if (!Array.isArray(body.models)) throw new Error("Kalsenti catalog response had no models array");
	return body.models
		.filter((entry): entry is CatalogEntry => entry !== null && typeof entry === "object" && typeof entry.id === "string")
		.map(toModel)
		.filter((model): model is ProviderModelConfig => model !== null);
}