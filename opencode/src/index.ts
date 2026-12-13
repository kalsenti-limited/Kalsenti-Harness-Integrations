import { Integration, Plugin, Provider } from "@opencode/plugin";

import { fetchKalsentiModels } from "./catalog";
import { GATEWAY_URL, INTEGRATION_ID, PROVIDER_ID } from "./config";
import { createOAuthMethod } from "./oauth";

const CATALOG_REFRESH_MS = 6 * 60 * 60_000;

export default Plugin.define({
	id: PROVIDER_ID,
	async setup(ctx) {
		const providerID = Provider.ID.make(PROVIDER_ID);
		const integrationID = Integration.ID.make(INTEGRATION_ID);
		const source = { models: await fetchKalsentiModels().catch(() => []) };

		await ctx.integration.transform((editor) => {
			editor.update(INTEGRATION_ID, (integration) => {
				integration.name = "Kalsenti";
			});
			editor.method.update(createOAuthMethod());
		});

		// Same convenience as the OMP extension: a key already in the environment
		// works without the browser flow. settings.apiKey takes the resolved
		// value — the {env:…} form is only expanded in user config files, not in
		// plugin-provided settings.
		const envKey = process.env.KALSENTI_API_KEY?.trim();
		const info = {
			...Provider.Info.empty(providerID),
			name: "Kalsenti",
			activation: "enabled" as const,
			package: "@opencode/ai/providers/openai-compatible",
			integrationID,
			settings: {
				baseURL: GATEWAY_URL,
				...(envKey ? { apiKey: envKey } : {}),
			},
		};

		await ctx.provider.transform((editor) => {
			editor.add({ info, models: source.models });
		});

		const timer = setInterval(() => {
			void fetchKalsentiModels()
				.then((models) => {
					source.models = models;
					return ctx.provider.reload();
				})
				.catch(() => {});
		}, CATALOG_REFRESH_MS);
		timer.unref?.();

		return () => clearInterval(timer);
	},
});
