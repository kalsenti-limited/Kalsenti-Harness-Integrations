#!/usr/bin/env node
// Build a per-user CC Switch provider import link. Run on the server after login;
// never put a key in a public page or log.
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    app: { type: "string" },
    key: { type: "string" },
    model: { type: "string", default: "deepseek-v4-1-flash" },
    name: { type: "string", default: "Kalsenti" },
  },
});

const app = values.app;
if (!app || !values.key) {
  console.error("usage: node make-link.mjs --app <claude|codex|opencode|openclaw|hermes|pi> --key <key> [--model <id>]");
  process.exit(1);
}

const endpoints = {
  claude: { endpoint: "https://gateway.kalsenti.ai", apiFormat: "anthropic" },
  codex: { endpoint: "https://gateway.kalsenti.ai/v1", apiFormat: "openai_responses" },
  opencode: { endpoint: "https://gateway.kalsenti.ai/v1", apiFormat: "openai_chat" },
  openclaw: { endpoint: "https://gateway.kalsenti.ai/v1", apiFormat: "openai_chat" },
  hermes: { endpoint: "https://gateway.kalsenti.ai/v1", apiFormat: "openai_chat" },
  pi: { endpoint: "https://gateway.kalsenti.ai/v1", apiFormat: "openai_chat" },
};
const target = endpoints[app];
if (!target) {
  console.error(`unsupported app: ${app}`);
  process.exit(1);
}

const params = new URLSearchParams({
  resource: "provider",
  app,
  name: values.name,
  endpoint: target.endpoint,
  apiKey: values.key,
  apiFormat: target.apiFormat,
  model: values.model,
});
if (app === "claude") {
  params.set("sonnetModel", values.model);
  params.set("opusModel", values.model);
  params.set("haikuModel", "deepseek-v4-1-flash");
}
console.log(`ccswitch://v1/import?${params.toString()}`);
