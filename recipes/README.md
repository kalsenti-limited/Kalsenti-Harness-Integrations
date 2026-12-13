# Kalsenti connection recipes

Use these when a harness has no provider-plugin API, or when a plugin is not
needed. Each recipe is a direct configuration for the harness with no wrapper
process to run.

## Supported harnesses

| Harness | Integration | Login | Model prices |
| --- | --- | --- | --- |
| Oh My Pi | `omp/` plugin | Browser PKCE | Live catalog |
| OpenCode 2 | `opencode/` plugin | Browser PKCE | Live catalog |
| OpenCode 1.x | `opencode-v1/` plugin | Browser PKCE | Live catalog |
| OpenClaw | `openclaw/` plugin | API key | Manifest catalog |
| Hermes Agent | `hermes/` provider plugin | API key | No provider price API |
| Claude Code | Recipe | API key | Gateway does not expose |
| Codex | Recipe | API key env | Gateway does not expose |
| Pi | Recipe | API key env | `models.json` cost fields |
| Zed | Recipe | API key env | No price field |
| Continue | Recipe | API key env | No provider price API |
| Cline | Recipe | API key | Cline does not show cost |
| Roo Code | Recipe | API key | Roo does not show cost |
| Cursor | Recipe | API key | Cursor does not show cost |
| Aider | Recipe | API key env | Aider does not show cost |
| DeepSeek Harness | Recipe | API key env | No price field |
| CC Switch | Deep link generator | API key | Manual Pricing tab |
| Goose | Recipe | API key env | Optional per-token price fields |
| Crush | Recipe | API key env | Optional price flags |
| Qwen Code | Recipe | API key env | No price field |
| GitHub Copilot CLI | Recipe | API key | No price field |
| Kilo Code | Recipe | API key env | Optional `cost` fields |
| Amp | Recipe | API key | No price field |
| Factory droid | Recipe | API key env | No price field |
| OpenHands | Recipe | API key | No price field |
| gptme | Recipe | API key env | No price field |
| LibreChat | Recipe | API key env | No price field |
| Mistral Vibe CLI | Recipe | API key env | Manual `input_price`/`output_price` |
| Kimi Code CLI | Recipe | API key env | No price field |
| Avante.nvim | Recipe | API key env | No price field |
| CodeCompanion.nvim | Recipe | API key env | No price field |
| JetBrains IDEs | Recipe | API key | No price field |
| Open WebUI | Recipe | API key / env | No price field |
| VS Code native | Not built | — | — |

`VS Code native` refers to the `LanguageModelChatProviders` API. The maintained
VS Code path is Continue, Cline, or Roo Code; see [`vscode/README.md`](vscode/README.md).

## Install locations

| Recipe | File or UI path |
| --- | --- |
| Claude Code | `~/.claude/settings.json` (`env` block) |
| Codex | `~/.codex/config.toml` |
| Pi | `~/.pi/agent/models.json` |
| Zed | Zed `settings.json` (`language_models` block) |
| Continue | `~/.continue/config.yaml` |
| Cline | Cline settings UI |
| Roo Code | Roo Code settings UI |
| Cursor | Cursor Settings -> Models |
| Aider | `~/.aider.conf.yml` |
| DSH | `$DSH_HOME/profiles/<profile>/cordis.patch.yml` |
| CC Switch | Generate a `ccswitch://` link on the server after login |
| Goose | `~/.config/goose/custom_providers/kalsenti.json` |
| Crush | `~/.config/crush/crushrc` |
| Qwen Code | `~/.qwen/settings.json` |
| GitHub Copilot CLI | `~/.copilot/providers.json` |
| Kilo Code | `~/.config/kilo/kilo.jsonc` (or the Providers UI) |
| Amp | Amp Settings -> Model Routing (Custom URL) |
| Factory droid | `~/.factory/settings.json` (`customModels`) |
| OpenHands | OpenHands Settings -> LLM -> Advanced |
| gptme | `~/.config/gptme/config.toml` |
| LibreChat | `librechat.yaml` (`endpoints.custom`) |
| Mistral Vibe CLI | `~/.vibe/config.toml` |
| Kimi Code CLI | `~/.kimi-code/config.toml` |
| Avante.nvim | `~/.config/nvim/lua/plugins/avante.lua` |
| CodeCompanion.nvim | `~/.config/nvim/lua/plugins/codecompanion.lua` |
| JetBrains IDEs | Settings -> Tools -> AI Assistant -> Providers & API keys |
| Open WebUI | Admin Panel -> Settings -> Connections (or `OPENAI_API_BASE_URL`) |

The `*.example.*` files are templates. Replace `sk-kalsenti-REPLACE` only in
your local copy; never commit keys. For env-based recipes, export
`KALSENTI_API_KEY` in the shell that launches the harness.

## Refresh the static catalogs

OpenClaw, Hermes (fallback list), Pi, Zed, and DSH carry static model lists.
Regenerate them from the public API after a model or price change:

```bash
node scripts/refresh-catalogs.mjs
git diff
```

Review the diff before committing: a model that leaves the public catalog is
dropped from every static file.

## Model IDs

Current public IDs live at `https://kalsenti.ai/api/models`. Current public
defaults:

- `deepseek-v4-1-flash` — 1M context, 128K output, text + image
- `deepseek-v4-1-flash-abliterated` — 1M context, 128K output, text + image
- `glm-5-3-abliterated` — 1.05M context, 131K output, text
- `glm-5-3-flash-abliterated` — 1.05M context, 131K output, text

Private models are key- and account-scoped. Use the exact ID from your Kalsenti
dashboard; public recipes do not enumerate them.

## License

The recipes are MIT. Upstream harness licenses differ; see [`../LICENSES.md`](../LICENSES.md).
