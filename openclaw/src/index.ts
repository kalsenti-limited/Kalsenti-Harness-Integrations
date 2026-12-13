import { defineSingleProviderPluginEntry } from "openclaw/plugin-sdk/provider-entry";
import type { ModelProviderConfig } from "openclaw/plugin-sdk/provider-model-shared";

import manifest from "../openclaw.plugin.json" with { type: "json" };

const catalog = manifest.modelCatalog.providers.kalsenti;

// Same overrides as the other Kalsenti integrations: point a dev install at a
// local gateway without editing the committed manifest.
const baseUrl = (process.env.KALSENTI_GATEWAY_URL ?? catalog.baseUrl).replace(/\/+$/, "");

function provider(): ModelProviderConfig {
	return {
		baseUrl,
		api: "openai-completions",
		// The key stays a reference, never a literal: OpenClaw resolves it from
		// the environment at request time and redacts it in config output.
		apiKey: { source: "env", provider: "default", id: "KALSENTI_API_KEY" },
		models: catalog.models,
	};
}

export default defineSingleProviderPluginEntry({
	id: "kalsenti",
	name: "Kalsenti",
	description: "Kalsenti models through the Kalsenti gateway",
	manifest,
	provider: {
		label: "Kalsenti",
		docsPath: "/providers/kalsenti",
		catalog: {
			buildProvider: provider,
			buildStaticProvider: provider,
		},
	},
});
