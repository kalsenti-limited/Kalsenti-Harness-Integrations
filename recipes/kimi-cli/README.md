# Kalsenti in Kimi Code CLI

Kimi Code CLI (`kimi-cli`) supports custom OpenAI-compatible providers in
`~/.kimi/config.toml` (or `~/.kimi-code/config.toml`). Tested with `kimi-cli`
1.52.0.

## Install

```bash
pip install kimi-cli
```

## Set up

1. Copy [`config.example.toml`](config.example.toml) to `~/.kimi/config.toml`
   (Windows: `%USERPROFILE%\.kimi\config.toml`), or merge `[providers.kalsenti]`
   and `[models.kalsenti-deepseek-v4-1-flash]` into your existing config.
2. Replace `sk-kalsenti-REPLACE` with your Kalsenti API key.
3. Start Kimi CLI:

   ```bash
   kimi
   ```

## Notes

- Use `type = "openai_legacy"` for OpenAI Chat Completions (or
  `type = "openai_responses"` for OpenAI Responses).
- Add more `[models.<alias>]` blocks with `provider = "kalsenti"` using exact
  model IDs from `https://kalsenti.ai/api/models`.

## Troubleshooting

- **Validation error on `type`**: Use `"openai_legacy"` (not `"openai"`).
- **401 / auth error**: Confirm `api_key` in `config.toml` is your active
  Kalsenti key and has not been revoked on the dashboard.
