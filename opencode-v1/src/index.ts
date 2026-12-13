import { fetchKalsentiModels } from "./catalog";
import { createAuth } from "./oauth";
import { mergeProvider } from "./provider";

type Config = { provider?: Record<string, any> } & Record<string, any>;

export type Hooks = {
	config?: (config: Config) => Promise<void>;
	auth?: ReturnType<typeof createAuth>;
};

/**
 * OpenCode 1.x server plugin. The hook that matters runs before the config is read, so the provider and its models are
 * present for the CLI, the desktop app and anything else driving the same server.
 */
export const server = async (): Promise<Hooks> => ({
	config: async (config) => {
		const models = await fetchKalsentiModels();
		mergeProvider(config, models);
		if (process.env.KALSENTI_DEBUG) {
			console.warn(`[kalsenti] provider registered with ${Object.keys(models).length} models`);
		}
	},
	auth: createAuth(),
});

export default { id: "kalsenti", server };
