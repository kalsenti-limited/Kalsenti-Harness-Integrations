# Kalsenti in Goose

Goose supports declarative OpenAI- and Anthropic-compatible custom providers.

## Install

```bash
curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | bash
```

## Set up

1. Copy [`kalsenti.example.json`](kalsenti.example.json) to
   `~/.config/goose/custom_providers/kalsenti.json`
   (Windows: `%APPDATA%\Block\goose\config\custom_providers\kalsenti.json`).
2. Export your key:

   ```bash
   export KALSENTI_API_KEY=sk-kalsenti-...
   ```

3. Start a session:

   ```bash
   goose session start --provider kalsenti
   ```

   Or select it in `goose configure` -> Custom Providers.

```json
{
  "name": "kalsenti",
  "engine": "openai",
  "display_name": "Kalsenti",
  "api_key_env": "KALSENTI_API_KEY",
  "base_url": "https://gateway.kalsenti.ai/v1/chat/completions",
  "models": [{ "name": "deepseek-v4-1-flash", "context_limit": 1000000 }],
  "supports_streaming": true,
  "requires_auth": true
}
```

## Notes

- Use exact model IDs from `https://kalsenti.ai/api/models`; add more entries
  to `models` to expose them in the picker.
- For Anthropic Messages, use `"engine": "anthropic"` with `base_url`
  `https://gateway.kalsenti.ai`.
- Optional `input_token_cost` and `output_token_cost` fields are in USD per
  token (catalog micro-dollars per 1M divided by `1e12`); both must be set to
  take effect.

## Troubleshooting

- **401 / auth error**: Confirm `KALSENTI_API_KEY` is exported in the shell that
  launches Goose.
- **Provider not listed**: Verify the JSON file is valid and located inside
  `custom_providers/` (not the parent `goose/` directory).
