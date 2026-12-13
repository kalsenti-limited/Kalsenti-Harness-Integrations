#!/usr/bin/env node
// Regenerate the static catalogs from Kalsenti's public API. Run after a model
// or price change, then commit the diff.
import { readFile, writeFile } from "node:fs/promises";

const CATALOG_URL = process.env.KALSENTI_CATALOG_URL ?? "https://kalsenti.ai/api/models";

const response = await fetch(CATALOG_URL, { headers: { accept: "application/json" } });
if (!response.ok) throw new Error(`catalog returned ${response.status}`);
const body = await response.json();
if (!Array.isArray(body.models)) throw new Error("catalog has no models array");

// Everything public with published limits; the API already hides private models.
// A hardcoded allowlist silently dropped new models from every static catalog.
const models = body.models.filter(
  (model) =>
    typeof model.context === "number" &&
    model.context > 0 &&
    typeof model.maxOutputTokens === "number" &&
    model.maxOutputTokens > 0 &&
    [model.inputMicros, model.outputMicros, model.cacheReadMicros, model.cacheWriteMicros].every(Number.isFinite),
);
if (models.length === 0) throw new Error("catalog has no models with published limits");

const usd = (micros) => micros / 1_000_000;
const input = (model) => (model.modalities?.includes("image") ? ["text", "image"] : ["text"]);
const cost = (model) => ({
  input: usd(model.inputMicros),
  output: usd(model.outputMicros),
  cacheRead: usd(model.cacheReadMicros),
  cacheWrite: usd(model.cacheWriteMicros),
});

const manifestPath = new URL("../openclaw/openclaw.plugin.json", import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
if (!models.some((model) => model.id === manifest.modelCatalog.providers.kalsenti.defaultModel)) {
  manifest.modelCatalog.providers.kalsenti.defaultModel = models[0].id;
}
manifest.modelCatalog.providers.kalsenti.models = models.map((model) => ({
  id: model.id,
  name: model.name,
  reasoning: true,
  input: input(model),
  contextWindow: model.context,
  maxTokens: model.maxOutputTokens,
  cost: cost(model),
}));
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const pi = {
  $schema: "https://pi.dev/schemas/models.schema.json",
  providers: {
    kalsenti: {
      name: "Kalsenti",
      baseUrl: "https://gateway.kalsenti.ai/v1",
      api: "openai-completions",
      apiKey: "KALSENTI_API_KEY",
      authHeader: true,
      models: models.map((model) => ({
        id: model.id,
        name: model.name,
        reasoning: true,
        input: input(model),
        cost: cost(model),
        contextWindow: model.context,
        maxTokens: model.maxOutputTokens,
      })),
    },
  },
};
await writeFile(new URL("../recipes/pi/models.example.json", import.meta.url), `${JSON.stringify(pi, null, 2)}\n`);

const zed = {
  language_models: {
    openai_compatible: {
      kalsenti: {
        api_url: "https://gateway.kalsenti.ai/v1",
        available_models: models.map((model) => ({
          name: model.id,
          display_name: model.name,
          max_tokens: model.context,
          max_output_tokens: model.maxOutputTokens,
          capabilities: {
            tools: true,
            images: input(model).includes("image"),
            parallel_tool_calls: false,
            prompt_cache_key: false,
            chat_completions: true,
            interleaved_reasoning: false,
            max_tokens_parameter: true,
          },
        })),
      },
    },
  },
};
await writeFile(new URL("../recipes/zed/settings.example.json", import.meta.url), `${JSON.stringify(zed, null, 2)}\n`);

const dsh = `- id: llm-pi-ai
  config:
    providers:
      kalsenti:
        displayName: Kalsenti
        apiKeyEnv: KALSENTI_API_KEY
        api: openai-completions
        baseURL: https://gateway.kalsenti.ai/v1
        compat:
          supportsDeveloperRole: false
          maxTokensField: max_tokens
        models:
${models.map((model) => `          - id: ${model.id}\n            contextWindow: ${model.context}\n            maxTokens: ${model.maxOutputTokens}\n            input: [${input(model).join(", ")}]`).join("\n")}
`;
const dshDefault = `- id: agent-default-model
  config:
    provider: kalsenti
    model: ${models[0].id}
`;
await writeFile(new URL("../recipes/dsh/cordis.patch.example.yml", import.meta.url), dsh + dshDefault);

const hermesPath = new URL("../hermes/kalsenti/__init__.py", import.meta.url);
const hermesSrc = await readFile(hermesPath, "utf8");
const hermesModelsBlock = `_PUBLIC_MODELS = (\n${models.map((model) => `    "${model.id}",`).join("\n")}\n)`;
const updatedHermes = hermesSrc.replace(/_PUBLIC_MODELS = \([\s\S]*?\)/, hermesModelsBlock);
if (updatedHermes === hermesSrc && !hermesSrc.includes(hermesModelsBlock)) {
  throw new Error("could not find _PUBLIC_MODELS block in hermes/kalsenti/__init__.py");
}
await writeFile(hermesPath, updatedHermes);

console.log(`refreshed ${models.length} public models`);
