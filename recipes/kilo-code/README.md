# Kalsenti in Kilo Code

Kilo Code (VS Code extension and CLI) supports custom OpenAI Compatible, OpenAI
Responses, and Anthropic Messages providers.

## Install

```bash
npm install -g @kilocode/cli
```

For VS Code, install the Kilo Code extension (pre-release channel) instead.

## Set up

### UI (extension or `/connect` in CLI)

1. Open Settings -> Providers -> **Custom provider**.
2. Provider ID: `kalsenti`; Display name: `Kalsenti`.
3. Provider API: **OpenAI Compatible**; Base URL:
   `https://gateway.kalsenti.ai/v1`; API key: your Kalsenti key.
4. Add `deepseek-v4-1-flash` (Kilo auto-fetches models from `/v1/models`).

### Config file (CLI)

Copy [`kilo.example.jsonc`](kilo.example.jsonc) to `~/.config/kilo/kilo.jsonc`,
export `KALSENTI_API_KEY`, and restart `kilo`:

```jsonc
{
  "$schema": "https://app.kilo.ai/config.json",
  "model": "openai-compatible/deepseek-v4-1-flash",
  "provider": {
    "openai-compatible": {
      "options": {
        "apiKey": "{env:KALSENTI_API_KEY}",
        "baseURL": "https://gateway.kalsenti.ai/v1"
      },
      "models": {
        "deepseek-v4-1-flash": {
          "name": "DeepSeek V4.1 Flash",
          "tool_call": true,
          "limit": { "context": 1000000, "output": 128000 }
        }
      }
    }
  }
}
```

## Notes

- Use exact IDs from `https://kalsenti.ai/api/models`.
- Always set `limit.context` and `limit.output` on custom models; zero limits
  disable compaction and context tracking.

## Troubleshooting

- **401 / auth fails with `{env:KALSENTI_API_KEY}`**: `{env:...}` only resolves
  in trusted global config (`~/.config/kilo/kilo.jsonc`), not in a project
  config file committed to a repository. Also confirm `KALSENTI_API_KEY` is
  exported in the environment launching Kilo.
