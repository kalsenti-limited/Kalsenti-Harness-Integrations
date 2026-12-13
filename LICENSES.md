# Licenses

Our original code in this repository is released under the **MIT License**; see
`LICENSE`. That covers the OMP, OpenCode, OpenClaw, and Hermes integrations, the
catalog refresh script, and the configuration recipes.

We do not vendor or copy upstream harness source. Integrations use each
harness's public plugin/provider API or write that harness's documented
configuration format. The table records the upstream license you are accepting
when you install and use that harness; it does not change our MIT grant.

| Harness | Upstream license | Notes |
| --- | --- | --- |
| Oh My Pi (`can1357/oh-my-pi`) | MIT | Plugin API and host package are MIT. |
| OpenCode (`anomalyco/opencode`) | MIT | `@opencode/plugin` and `@opencode/schema` are MIT. |
| OpenClaw (`openclaw/openclaw`) | MIT | Plugin SDK is experimental; pin the host version. |
| Hermes Agent (`NousResearch/hermes-agent`) | MIT | Provider plugin layout is documented and MIT. |
| Cline (`cline/cline`) | Apache-2.0 | Config-only recipe; no Cline code redistributed. |
| Roo Code (`RooCodeInc/Roo-Code`) | Apache-2.0 | Config-only recipe; no Roo code redistributed. |
| Continue (`continuedev/continue`) | Apache-2.0 | Config-only recipe. |
| Codex (`openai/codex`) | Apache-2.0 | Config-only recipe. |
| Aider (`Aider-AI/aider`) | Apache-2.0 | Config-only recipe. |
| VS Code (`microsoft/vscode`) | MIT | The extension host/API package is MIT; Marketplace distribution has separate terms. |
| Zed (`zed-industries/zed`) | GPL-3.0-or-later, with Apache-2.0 components | Config-only recipe. Do not copy Zed GPL source into this MIT repo. |
| Pi (`badlogic/pi-mono`) | MIT | Config-only `models.json` recipe. |
| DeepSeek Harness (`deepseek-ai/deepseek-harness`) | MIT | Preview API; config-only recipe. |
| CC Switch (`farion1231/cc-switch`) | MIT | We generate the documented `ccswitch://` deep link; no CC Switch code. |
| Claude Code (`anthropics/claude-code`) | Proprietary, no OSS license | Config-only recipe. Use is governed by Anthropic's Commercial Terms; no Claude Code code is copied or redistributed. |
| Cursor | Proprietary | Config-only instructions; no Cursor code. |
| Goose (`aaif-goose/goose`) | Apache-2.0 | Config-only recipe; no Goose code redistributed. |
| Crush (`charmbracelet/crush`) | FSL-1.1-MIT | Config-only recipe. FSL bans competing commercial services; config text only, no vendored code. |
| Qwen Code (`QwenLM/qwen-code`) | Apache-2.0 | Config-only recipe. |
| GitHub Copilot CLI (`github/copilot-cli`) | Proprietary | Config-only recipe; use governed by GitHub's terms, no Copilot code copied. |
| Kilo Code (`Kilo-Org/kilocode`) | MIT | Config-only recipe. |
| Amp (`@sourcegraph/amp`) | Proprietary | UI/CLI instructions only; no Amp code. |
| Factory droid | Proprietary | Config-only recipe; no Factory code. |
| OpenHands (`All-Hands-AI/OpenHands`) | MIT | Settings-UI recipe; no OpenHands code. |
| gptme (`gptme/gptme`) | MIT | Config-only recipe. |
| LibreChat (`danny-avila/LibreChat`) | MIT | Config-only recipe. |
| Mistral Vibe (`mistralai/mistral-vibe`) | Apache-2.0 | Config-only recipe. |
| Kimi Code CLI (`MoonshotAI/kimi-cli`) | Apache-2.0 | Config-only recipe. |
| Avante.nvim (`yetone/avante.nvim`) | Apache-2.0 | Config-only Lua recipe. |
| CodeCompanion.nvim (`olimorris/codecompanion.nvim`) | MIT | Config-only Lua recipe. |
| JetBrains AI Assistant | Proprietary | UI configuration instructions only. |
| Open WebUI (`open-webui/open-webui`) | Open WebUI License | Env/UI instructions only. |

## What MIT means here

You may use, modify, and redistribute our integration code, including inside a
commercial product, provided the MIT copyright and permission notice stays with
substantial copies. There is no warranty.

If you copy Apache-2.0 upstream code later, keep its `LICENSE` and any `NOTICE`
file and mark modified files. If you copy GPL-3.0 Zed code, the combined work
must be GPL-3.0; this repository deliberately does not do that. If you
redistribute a Claude Code or Cursor binary, their terms apply, not MIT.

## Plugin API compatibility

OpenClaw, OpenCode, and OMP plugin APIs are evolving; OpenClaw labels its plugin
API experimental and OpenCode 2 is a new API. The pins in each package are the
tested versions. A host upgrade may require an integration update even though
our MIT license is unchanged.
