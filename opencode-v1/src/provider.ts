import type { ModelConfig } from "./catalog";
import { GATEWAY_URL, PROVIDER_ID } from "./config";

export type ProviderEntry = {
	npm: string;
	name: string;
	options: { baseURL: string; apiKey?: string };
	models: Record<string, ModelConfig>;
};

/** The provider OpenCode needs in its config; the credential comes from `opencode auth login` unless env-provided. */
export function providerEntry(models: Record<string, ModelConfig>): ProviderEntry {
	const envKey = process.env.KALSENTI_API_KEY?.trim();
	return {
		npm: "@ai-sdk/openai-compatible",
		name: "Kalsenti",
		options: { baseURL: GATEWAY_URL, ...(envKey ? { apiKey: envKey } : {}) },
		models,
	};
}

/**
 * Add the Kalsenti provider to the config the server is about to load. A provider entry the user wrote themselves wins
 * field by field, so a custom base URL or an extra model is not overwritten.
 */
export function mergeProvider(config: Record<string, any>, models: Record<string, ModelConfig>): void {
	const existing = config.provider?.[PROVIDER_ID];
	const base = providerEntry(models);
	config.provider ??= {};
	config.provider[PROVIDER_ID] = {
		...base,
		...existing,
		options: { ...base.options, ...existing?.options },
		models: { ...base.models, ...existing?.models },
	};
	// Disconnecting a config provider from the desktop writes its id into disabled_providers, which hides it from the
	// provider list for good. The plugin owns this provider, so it comes back: removing the plugin is how to remove it.
	if (Array.isArray(config.disabled_providers)) {
		config.disabled_providers = config.disabled_providers.filter((id: unknown) => id !== PROVIDER_ID)
	}
}
