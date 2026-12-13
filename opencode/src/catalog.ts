import { Money } from "@opencode/schema/money";
import { Model, Provider } from "@opencode/plugin";

import { CATALOG_URL, PROVIDER_ID } from "./config";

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

const providerID = Provider.ID.make(PROVIDER_ID);

export function toModel(entry: CatalogEntry): Model.Info | null {
	const prices = [entry.inputMicros, entry.outputMicros, entry.cacheReadMicros, entry.cacheWriteMicros];
	if (prices.some((micros) => !Number.isFinite(micros))) return null;
	if (typeof entry.context !== "number" || entry.context <= 0) return null;
	if (typeof entry.maxOutputTokens !== "number" || entry.maxOutputTokens <= 0) return null;

	const [input, output, cacheRead, cacheWrite] = prices.map((micros) =>
		Money.USDPerMillionTokens.make(micros / 1_000_000),
	);
	return {
		...Model.Info.default(providerID, Model.ID.make(entry.id)),
		name: entry.name || entry.id,
		capabilities: {
			tools: true,
			input: entry.modalities?.includes("image") ? ["text", "image"] : ["text"],
			output: ["text"],
		},
		cost: [{ input, output, cache: { read: cacheRead, write: cacheWrite } }],
		limit: { context: entry.context, output: entry.maxOutputTokens },
	};
}

export async function fetchKalsentiModels(
	apiKey: string | undefined = process.env.KALSENTI_API_KEY?.trim() || undefined,
): Promise<Model.Info[]> {
	const response = await fetch(CATALOG_URL, {
		headers: {
			accept: "application/json",
			// The key answers as the account behind it: models it may use privately, and only the ones the key may call.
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
		.filter((model): model is Model.Info => model !== null);
}
