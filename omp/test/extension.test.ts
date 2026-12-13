import { expect, mock, test } from "bun:test";
import type { ExtensionAPI, ExtensionContext, ProviderConfig } from "@oh-my-pi/pi-coding-agent";
import type { AssistantMessage } from "@oh-my-pi/pi-ai";

import kalsentiExtension from "../src";
import { fetchKalsentiModels } from "../src/catalog";
import { loginKalsenti } from "../src/oauth";

type Handler = (event: unknown, ctx: ExtensionContext) => unknown;

function loadExtension() {
	const handlers = new Map<string, Handler>();
	const providers = new Map<string, ProviderConfig>();
	const pi = {
		setLabel() {},
		registerProvider(name: string, config: ProviderConfig) {
			providers.set(name, config);
		},
		on(event: string, handler: Handler) {
			handlers.set(event, handler);
		},
	} as unknown as ExtensionAPI;
	kalsentiExtension(pi);
	return { handlers, providers };
}

function failedTurn(provider: string, errorStatus: number): AssistantMessage {
	return {
		role: "assistant",
		provider,
		model: "deepseek-v4-1-flash",
		api: "openai-completions",
		content: [],
		usage: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0,
			totalTokens: 0,
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
		},
		stopReason: "error",
		errorStatus,
		errorMessage: `${errorStatus} Invalid API key`,
		timestamp: Date.now(),
	} as AssistantMessage;
}

test("a revoked Kalsenti key warns once per minute, other providers never warn", async () => {
	const { handlers } = loadExtension();
	const messageEnd = handlers.get("message_end");
	expect(messageEnd).toBeDefined();

	const notify = mock(() => {});
	const ctx = { ui: { notify } } as unknown as ExtensionContext;
	const realNow = Date.now;
	let now = 1_000_000;
	Date.now = () => now;
	try {
		await messageEnd!({ type: "message_end", message: failedTurn("kalsenti", 401) }, ctx);
		await messageEnd!({ type: "message_end", message: failedTurn("kalsenti", 401) }, ctx);
		expect(notify).toHaveBeenCalledTimes(1);
		expect(notify).toHaveBeenCalledWith(
			"Kalsenti sign-in expired or was revoked. Run /login kalsenti.",
			"warning",
		);

		now += 61_000;
		await messageEnd!({ type: "message_end", message: failedTurn("other-provider", 401) }, ctx);
		await messageEnd!({ type: "message_end", message: failedTurn("kalsenti", 500) }, ctx);
		expect(notify).toHaveBeenCalledTimes(1);

		now += 61_000;
		await messageEnd!({ type: "message_end", message: failedTurn("kalsenti", 401) }, ctx);
		expect(notify).toHaveBeenCalledTimes(2);
	} finally {
		Date.now = realNow;
	}
});

test("registers the provider against the gateway with login and live catalog", () => {
	const { providers } = loadExtension();
	expect(providers.get("kalsenti")).toEqual({
		baseUrl: "https://gateway.kalsenti.ai/v1",
		api: "openai-completions",
		authHeader: true,
		oauth: { name: "Kalsenti", login: loginKalsenti },
		fetchDynamicModels: fetchKalsentiModels,
	});
	// No env key means no fallback key config: the provider stays locked until /login.
	expect(providers.get("kalsenti")).not.toHaveProperty("apiKey");
});

test("uses KALSENTI_API_KEY as the fallback when it is set", () => {
	process.env.KALSENTI_API_KEY = "sk-kalsenti-test";
	try {
		const { providers } = loadExtension();
		expect(providers.get("kalsenti")).toMatchObject({ apiKey: "KALSENTI_API_KEY" });
	} finally {
		delete process.env.KALSENTI_API_KEY;
	}
});