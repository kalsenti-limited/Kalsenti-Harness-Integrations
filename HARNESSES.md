# Harness research

Researched 2026-11-19 against primary docs and, where noted, an installed host.

## Integration surface

| Harness | Surface | Our integration |
| --- | --- | --- |
| Oh My Pi | Extension API: `registerProvider`, OAuth, dynamic models | `omp/` |
| OpenCode 2 | Server plugin API: `plugins` config key, `Plugin.define`, provider/integration transforms | `opencode/` |
| OpenCode 1.x, CLI and Desktop | Server plugin hooks: `plugin` config key, `config` / `auth` / `provider` hooks | `opencode-v1/` |
| OpenClaw | Provider plugin SDK + `openclaw.plugin.json` catalog | `openclaw/` |
| Hermes Agent | `plugins/model-providers/<id>` `ProviderProfile` | `hermes/` |
| Pi | `models.json` compatible endpoint; extensions for OAuth | `recipes/pi/` |
| DeepSeek Harness | `llm-pi-ai` profile in `cordis.patch.yml` | `recipes/dsh/` |
| Claude Code | Env/settings `ANTHROPIC_BASE_URL` / `ANTHROPIC_AUTH_TOKEN` | `recipes/claude-code/` |
| Codex | `config.toml` `model_providers` with `wire_api` | `recipes/codex/` |
| Zed | `language_models.openai_compatible` settings | `recipes/zed/` |
| Continue | `config.yaml` OpenAI-compatible model | `recipes/continue/` |
| Cline | OpenAI Compatible provider UI | `recipes/cline/` |
| Roo Code | OpenAI Compatible provider UI | `recipes/roo-code/` |
| Cursor | OpenAI key + base URL override | `recipes/cursor/` |
| Aider | `openai-api-base` / `openai-api-key` | `recipes/aider/` |
| CC Switch | `ccswitch://v1/import` provider links | `recipes/cc-switch/` |
| Goose | `custom_providers/*.json` with `engine: openai\|anthropic` | `recipes/goose/` |
| Crush | `crushrc` `provider add --type completions\|responses\|messages` | `recipes/crush/` |
| Qwen Code | `settings.json` `modelProviders.openai` with auth type `openai`, `wireApi` | `recipes/qwen-code/` |
| GitHub Copilot CLI | `providers.json` BYOK (`type: openai\|anthropic\|azure`) | `recipes/copilot-cli/` |
| Kilo Code | Custom provider UI / `kilo.jsonc` `provider.<id>` | `recipes/kilo-code/` |
| Amp | Model Routing Custom URL connections (four wire formats) | `recipes/amp/` |
| Factory droid | `settings.json` `customModels[]` (`generic-chat-completion-api` / `anthropic`) | `recipes/factory/` |
| OpenHands | Settings → LLM → Advanced (LiteLLM `openai/<model>`) | `recipes/openhands/` |
| gptme | `config.toml` `[[providers]]` named OpenAI-compatible entry | `recipes/gptme/` |
| LibreChat | `librechat.yaml` `endpoints.custom[]` | `recipes/librechat/` |
| VS Code native | `LanguageModelChatProviders` API | Not built; use Cline/Continue/Roo |

## Verified locally

- **Oh My Pi 19.0.0** with `@oh-my-pi/pi-coding-agent` 18.22.2 (re-verified on 19.6.0). `omp install ./omp` links and lists the catalog; direct Git installs return the same models. A full inference round-trip ran against a local sandbox gateway.
- **OpenCode 1.19.6** (CLI) and **OpenCode Desktop 1.18.31** (`@opencode-aidesktop`, Electron over the same 1.x server). The 1.x line takes plugins through the `plugin` config key, or global `~/.config/opencode/plugins/` discovery; the `plugins` key is dropped with "cannot be represented in V1". `opencode-v1/` registers the provider and models in its `config` hook, so both the CLI and the desktop's own server see them; the desktop log showed `[kalsenti] provider registered with 1 models` and its `/config` served the Kalsenti provider. `opencode models kalsenti` and `opencode run -m kalsenti/...` completed round-trips against a local OpenAI-compatible server.
- **OpenCode 2.3.2**. Project-local plugin discovery loaded the server plugin, `opencode models --standalone` listed `kalsenti/...`, and `opencode run` completed an inference round-trip against the sandbox gateway. A throwaway OAuth test verified a local callback, PKCE exchange, and the API-key credential. A `KALSENTI_API_KEY` in the environment now works without the browser flow.
- **OpenClaw 2026.11.5**. `openclaw plugins install --link ./openclaw --force --accept-capabilities` loaded the plugin; `plugins inspect --runtime` reported a `plain-capability` text-inference provider `kalsenti`; an agent turn ran through the sandbox gateway. `plugins validate` is for tool/feature authoring metadata, so it rejects a provider-only entry by design.
- **Hermes Agent 0.19.0** (PyPI `hermes-agent`). The profile was rewritten against the real `ProviderProfile` dataclass — the earlier draft used fields that only exist in newer GitHub builds. `hermes -z … --provider kalsenti` completed an inference round-trip against the sandbox gateway.
- **Pi 0.73.1** (`@mariozechner/pi-coding-agent`). `models.json` loaded; `pi -p` completed a round-trip. The `apiKey` value must be the bare env var name (`KALSENTI_API_KEY`), not `$KALSENTI_API_KEY` — Pi resolves the name itself.
- **DeepSeek Harness 0.2.2-rc.1**. The patch composes and requests reach the gateway; the recipe now also patches `agent-default-model`, without which the profile keeps its `deepseek-official` default and demands `DEEPSEEK_API_KEY`.
- **Claude Code 2.1.9**. `claude -p` with `ANTHROPIC_BASE_URL`/`ANTHROPIC_AUTH_TOKEN` completed a round-trip through the sandbox gateway's Anthropic Messages endpoint.
- **Codex 0.170.0** (`@openai/codex`). `codex exec` completed a round-trip on the Responses wire. Codex sends `web_search` and `namespace` tool types by default, which the gateway rejects; the recipe sets `web_search = "disabled"` and `[agents] enabled = false`.
- **Aider 0.86.2**. `aider --model openai/…` with `OPENAI_API_BASE`/`OPENAI_API_KEY` completed a round-trip.
- **Goose 1.60.1**. The custom-provider JSON loaded and `goose run --text` completed a round-trip.
- **Crush 0.101.0**. Both the legacy `crush.json` and the current `crushrc` mechanism completed a round-trip; the recipe uses `crushrc`.
- **Qwen Code 0.28.0**. A custom `selectedType` crashes this release; the recipe uses auth type `openai` with a `modelProviders.openai` entry pointing at the gateway, verified with a round-trip.
- Editor recipes (Zed, Cline, Roo, Kilo, Continue, Cursor) and the remaining app recipes (Copilot CLI, Amp, Factory, OpenHands, gptme, LibreChat) were validated against their primary docs and parsed as JSON/TOML/YAML, but their hosts were not run here. The CC Switch generator's link shape was verified.

## Why these choices

- **OMP/OpenCode** have real provider and OAuth APIs, so they get browser sign-in and live catalogs. OpenCode has two API lines: `opencode/` targets the V2 `plugins`/`Plugin.define` runtime, `opencode-v1/` the 1.x `plugin` hooks that the shipping CLI and Desktop load.
- **OpenClaw** supports a declarative catalog plus a small provider entry; OAuth is not included because its plugin auth API is experimental and changing.
- **Hermes** auto-wires a provider from a profile; its provider API has no price field, so prices remain in the dashboard.
- **Pi, DSH, Zed, Continue, Cline, Roo, Cursor, Aider** expose OpenAI-compatible configuration but no general provider-plugin API. Recipes are the correct integration, not a wrapper process.
- **Claude Code and Codex** speak Anthropic Messages / OpenAI Responses but are configured through environment or `config.toml`, not a provider plugin.
- **VS Code native** requires an extension that implements streaming, tool calls, token counting, SecretStorage, and activation. That is a product of its own; the existing VS Code extensions already accept the gateway.
- **CC Switch** has no provider-plugin API. Its documented per-user `ccswitch://` link is the supported path and is generated after login.

## License constraints

See [`LICENSES.md`](LICENSES.md). No upstream code is copied. Zed is primarily GPL-3.0-or-later, so its config recipe is text-only. Claude Code and Cursor are proprietary. Apache-2.0 harnesses (Cline, Roo, Continue, Codex, Aider) are used only through their config formats.

## OAuth client registration

OpenCode uses the `oa_opencode` OAuth client with the exact redirect URI
`http://127.0.0.1:8788/callback`. OMP uses `oa_omp_extension` on port `8787`.
Do not reuse one client across harnesses; redirect URIs are exact-match.
