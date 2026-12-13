# Kalsenti Harness Integrations

Kalsenti provider integrations for coding agents and harnesses. Each subfolder is
self-contained and installs into that harness's own plugin or configuration
system.

## Integrations

| Folder | Harness | What it provides |
| --- | --- | --- |
| [`omp/`](omp/) | [Oh My Pi](https://github.com/can1357/oh-my-pi) | Browser PKCE login, live catalog, 401 expiry notice |
| [`opencode/`](opencode/) | [OpenCode 2](https://opencode.ai) | Browser PKCE login, live catalog |
| [`opencode-v1/`](opencode-v1/) | OpenCode 1.x (CLI and Desktop) | Browser PKCE login, live catalog |
| [`openclaw/`](openclaw/) | [OpenClaw](https://openclaw.ai) | Provider plugin, static manifest catalog |
| [`hermes/`](hermes/) | [Hermes Agent](https://github.com/NousResearch/hermes-agent) | Model-provider profile, live `/models` probe |
| [`recipes/`](recipes/) | Claude Code, Codex, Pi, Zed, Continue, Cline, Roo Code, Cursor, Aider, DSH, CC Switch, Goose, Crush, Qwen Code, Copilot CLI, Kilo Code, Amp, Factory droid, OpenHands, gptme, LibreChat, Mistral Vibe, Kimi CLI, Avante.nvim, CodeCompanion.nvim, JetBrains IDEs, Open WebUI, VS Code | Config recipes and a CC Switch link generator |

## Quick install

```bash
# Oh My Pi
omp install "git+https://github.com/kalsenti-limited/Kalsenti-Harness-Integrations.git#main"
# or from a local checkout:
omp install ./omp

# OpenCode 2
opencode plugin add "git+https://github.com/kalsenti-limited/Kalsenti-Harness-Integrations.git#main::path:opencode"

# OpenCode 1.x (CLI and Desktop): add the directory to ~/.config/opencode/opencode.json
#   "plugin": ["/path/to/Kalsenti-Harness-Integrations/opencode-v1"]

# OpenClaw (from a local checkout)
openclaw plugins install --link ./openclaw --force --accept-capabilities

# Hermes Agent (from a local checkout)
mkdir -p ~/.hermes/plugins/model-providers
cp -r hermes/kalsenti ~/.hermes/plugins/model-providers/
```

For all other harnesses, see [`recipes/README.md`](recipes/README.md).

## How they work

- **Authentication**: Kalsenti issues a normal, revocable API key. OMP and
  OpenCode mint it via browser PKCE consent; the other harnesses use
  `KALSENTI_API_KEY` or their own credential store. Keys do not use refresh
  tokens and can be renamed, budgeted, or revoked in the Kalsenti dashboard.
- **Model catalog**: `https://kalsenti.ai/api/models` returns the model list.
  When sent with a key, it returns public models plus any private models granted
  to that account or tag, at that account's prices, narrowed to what the key may
  call. Without a key, it returns the public catalog at list prices. Prices are
  in micro-dollars per million tokens (integrations divide by `1,000,000`).
  Models without published context or output limits are omitted.
- **Inference**: `https://gateway.kalsenti.ai/v1` speaks OpenAI Chat Completions
  and OpenAI Responses. Anthropic Messages uses the root URL without `/v1`
  (`https://gateway.kalsenti.ai`).
- **Static catalogs**: OpenClaw, Hermes (fallback list), Pi, Zed, and DSH carry
  static model entries. Run `node scripts/refresh-catalogs.mjs` to regenerate
  them from the public API.

## Tested versions

| Integration | Tested host |
| --- | --- |
| OMP | `@oh-my-pi/pi-coding-agent` 18.22.2; CLI 19.6.0 |
| OpenCode 2 | `@opencode/plugin` 2.3.2 |
| OpenCode 1.x | CLI 1.19.6; Desktop 1.18.31 |
| OpenClaw | 2026.11.5 |
| Hermes | `hermes-agent` 0.19.0 (PyPI) |

OpenClaw's plugin API is experimental and OpenCode 2 is a newer API line; pin
the host version you test. See [`HARNESSES.md`](HARNESSES.md) for API surfaces
and verification notes.

## Troubleshooting

- **`401` / invalid API key**: Check that `KALSENTI_API_KEY` is exported in the
  same shell that starts the harness, or re-run the harness's login command. Also
  verify the key has not expired or been revoked on the Kalsenti dashboard.
- **Missing private models**: Live catalog integrations only list private models
  after a key is configured (`KALSENTI_API_KEY` or login). Static-catalog
  integrations only list public models; use the exact model ID from your
  dashboard if the harness allows custom IDs.

See each subfolder's README for harness-specific troubleshooting.

## Development

```bash
# OMP
cd omp && bun install && bun test && bunx tsc --noEmit

# OpenCode 2
cd opencode && bun install && bun test && bunx tsc --noEmit

# OpenCode 1.x
cd opencode-v1 && bun install && bun test && bunx tsc --noEmit

# Static catalogs
node scripts/refresh-catalogs.mjs
```

## License

MIT for this repository. Upstream harness licenses differ; see
[`LICENSES.md`](LICENSES.md). No upstream source is vendored.
