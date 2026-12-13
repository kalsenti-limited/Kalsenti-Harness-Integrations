# Kalsenti in gptme

gptme accepts named OpenAI-compatible providers in its TOML config.

## Install

```bash
pipx install gptme
```

## Set up

1. Copy [`config.example.toml`](config.example.toml) to
   `~/.config/gptme/config.toml` (or append the `[[providers]]` block to your
   existing file). Secrets can also live in `config.local.toml` beside it.
2. Export your key:

   ```bash
   export KALSENTI_API_KEY=sk-kalsenti-...
   ```

3. Run gptme:

   ```bash
   gptme "explain this repo" -m kalsenti/deepseek-v4-1-flash
   ```

```toml
[[providers]]
name = "kalsenti"
base_url = "https://gateway.kalsenti.ai/v1"
api_key_env = "KALSENTI_API_KEY"
default_model = "deepseek-v4-1-flash"
```

## Notes

- Use exact IDs from `https://kalsenti.ai/api/models`; `-m kalsenti` alone uses
  `default_model`.
- Key resolution order: `api_key`, then `api_key_env`, then `KALSENTI_API_KEY`
  (`<PROVIDER_NAME>_API_KEY` fallback).

## Troubleshooting

- **Auth fails**: Check that `KALSENTI_API_KEY` is exported in the shell running
  gptme.
- **Provider not found**: Run `gptme providers list` to confirm the
  `[[providers]]` block parsed cleanly.
