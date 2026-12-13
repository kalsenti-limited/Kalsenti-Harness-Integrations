import { CATALOG_URL } from "./config";

/** One model entry in the OpenCode 1.x provider config (dollars per million tokens). */
export type ModelConfig = {
	name: string;
	limit: { context: number; output: number };
	cost: { input: number; output: number; cache_read: number; cache_write: number };
	modalities: { input: string[]; output: string[] };
	tool_call: boolean;
	attachment: boolean;
};

export type CatalogEntry = {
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

type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;

const CATALOG_TIMEOUT_MS = 10_000;
const CATALOG_TTL_MS = 6 * 60 * 60_000;

/** Micro-dollars per million tokens to dollars per million tokens. */
function perMillion(micros: number): number {
	return micros / 1_000_000;
}

/**
 * A catalog entry as OpenCode 1.x provider config, or null when it publishes no usable limits: OpenCode cannot size a
 * context window or a reply without them, so such a model is left out rather than guessed.
 */
export function toModelConfig(entry: CatalogEntry): ModelConfig | null {
	const prices = [entry.inputMicros, entry.outputMicros, entry.cacheReadMicros, entry.cacheWriteMicros];
	if (prices.some((micros) => !Number.isFinite(micros))) return null;
	if (typeof entry.context !== "number" || entry.context <= 0) return null;
	if (typeof entry.maxOutputTokens !== "number" || entry.maxOutputTokens <= 0) return null;

	return {
		name: entry.name || entry.id,
		limit: { context: entry.context, output: entry.maxOutputTokens },
		cost: {
			input: perMillion(entry.inputMicros),
			output: perMillion(entry.outputMicros),
			cache_read: perMillion(entry.cacheReadMicros),
			cache_write: perMillion(entry.cacheWriteMicros),
		},
		modalities: {
			input: entry.modalities?.includes("image") ? ["text", "image"] : ["text"],
			output: ["text"],
		},
		tool_call: true,
		attachment: entry.modalities?.includes("image") ?? false,
	};
}

type CatalogBody = { models?: unknown };

let cached: { models: Record<string, ModelConfig>; at: number } | null = null;

/** Drop the cached catalog; used by tests. */
export function resetCatalogCache(): void {
	cached = null;
}

/**
 * The public Kalsenti catalog as provider models, cached for six hours. An empty map is returned when the catalog is
 * unreachable so a network hiccup cannot stop OpenCode from starting; the next start tries again.
 */
export async function fetchKalsentiModels(
	fetchImpl: Fetcher = fetch,
	apiKey: string | undefined = process.env.KALSENTI_API_KEY?.trim() || undefined,
): Promise<Record<string, ModelConfig>> {
	if (cached && Date.now() - cached.at < CATALOG_TTL_MS) return cached.models;

	let response: Response;
	try {
		response = await fetchImpl(CATALOG_URL, {
			headers: {
				accept: "application/json",
				// The key answers as the account behind it: models it may use privately, and only the ones the key may call.
				...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
			},
			signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
		});
	} catch (error) {
		console.warn(`[kalsenti] catalog request failed: ${error instanceof Error ? error.message : String(error)}`);
		return cached?.models ?? {};
	}
	if (!response.ok) {
		console.warn(`[kalsenti] catalog returned ${response.status}`);
		return cached?.models ?? {};
	}

	const body = (await response.json().catch(() => null)) as CatalogBody | null;
	if (!Array.isArray(body?.models)) {
		console.warn("[kalsenti] catalog response had no models array");
		return cached?.models ?? {};
	}

	const models: Record<string, ModelConfig> = {};
	for (const entry of body.models) {
		if (entry === null || typeof entry !== "object" || typeof (entry as CatalogEntry).id !== "string") continue;
		const mapped = toModelConfig(entry as CatalogEntry);
		if (mapped) models[(entry as CatalogEntry).id] = mapped;
	}
	cached = { models, at: Date.now() };
	return models;
}
