# Codex

OpenAI's Codex CLI works with Kalsenti through its custom model providers.

## Install

```bash
npm install -g @openai/codex
```

## Set up

1. Create an API key on the [Developer page](https://kalsenti.ai/dashboard/developer).
2. Set it in your environment:

   ```bash
   # macOS / Linux
   export KALSENTI_API_KEY=sk-kalsenti-…
   # Windows (PowerShell)
   $env:KALSENTI_API_KEY = "sk-kalsenti-…"
   ```

3. Copy [`config.example.toml`](config.example.toml) to `~/.codex/config.toml`
   (Windows: `%USERPROFILE%\.codex\config.toml`). If you already have a config,
   merge the `model_providers.kalsenti` block into it.
4. Run `codex` and pick a Kalsenti model, or start straight away:

   ```bash
   codex --model deepseek-v4-1-flash
   ```

The two settings at the top of the example matter: Codex turns on its hosted
web-search tool and a sub-agent tool namespace by default, and the gateway
only accepts plain function tools. Without `web_search = "disabled"` and
`[agents] enabled = false`, requests fail with "That tool type is not
supported".

## Troubleshooting

- **"That tool type is not supported"** — the two settings above are missing
  from your config.
- **401 / Invalid API key** — check `KALSENTI_API_KEY` is set in the same
  terminal you run `codex` from.
- Codex warns that model metadata is missing for Kalsenti models; that warning
  is harmless.