import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

import { fetchKalsentiModels } from "./catalog";
import { GATEWAY_URL, PROVIDER_ID } from "./config";
import { loginKalsenti } from "./oauth";

const LABEL = "Kalsenti";
const EXPIRY_NOTICE = `${LABEL} sign-in expired or was revoked. Run /login ${PROVIDER_ID}.`;
const NOTICE_INTERVAL_MS = 60_000;

export default function kalsentiExtension(pi: ExtensionAPI) {
	pi.setLabel(LABEL);

	// Only declare the env fallback when a key is actually set. An OAuth provider whose apiKey names an unset
	// variable is still counted as configured, so its models look signed-in and the picker never offers /login.
	const envKey = process.env.KALSENTI_API_KEY?.trim();

	pi.registerProvider(PROVIDER_ID, {
		baseUrl: GATEWAY_URL,
		api: "openai-completions",
		authHeader: true,
		...(envKey ? { apiKey: "KALSENTI_API_KEY" } : {}),
		oauth: { name: LABEL, login: loginKalsenti },
		fetchDynamicModels: fetchKalsentiModels,
	});

	let lastNoticeAt = 0;
	const warnExpired = (ctx: ExtensionContext) => {
		const now = Date.now();
		if (now - lastNoticeAt < NOTICE_INTERVAL_MS) return;
		lastNoticeAt = now;
		ctx.ui.notify(EXPIRY_NOTICE, "warning");
	};

	// A 401 rejects the request before any response hook runs, but the failed
	// turn still settles as an assistant message carrying the HTTP status.
	pi.on("message_end", (event, ctx) => {
		const message = event.message;
		if (message.role !== "assistant") return;
		if (message.stopReason === "error" && message.errorStatus === 401 && message.provider === PROVIDER_ID) {
			warnExpired(ctx);
		}
	});
}