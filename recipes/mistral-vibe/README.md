# Kalsenti in Mistral Vibe CLI

Mistral Vibe (`mistral-vibe`) supports custom OpenAI-compatible providers in
`~/.vibe/config.toml`.

## Install

```bash
pip install mistral-vibe
```

## Set up

1. Copy [`config.example.toml`](config.example.toml) to `~/.vibe/config.toml`
   (Windows: `%USERPROFILE%\.vibe\config.toml`), or merge the `[[providers]]`
   and `[[models]]` blocks into your existing config.
2. Export your key:

   ```bash
   # macOS / Linux
   export KALSENTI_API_KEY=sk-kalsenti-...
   # Windows (PowerShell)
   $env:KALSENTI_API_KEY = "sk-kalsenti-..."
   ```

3. Start Vibe:

   ```bash
   vibe
   ```

## Notes

- `api_style = "openai"` and `backend = "generic"` route chat completions and
  tool calls through Kalsenti's OpenAI-compatible gateway.
- Add more `[[models]]` blocks with `provider = "kalsenti"` using exact IDs
  from `https://kalsenti.ai/api/models`.

## Troubleshooting

- **401 / auth error**: Confirm `KALSENTI_API_KEY` is exported in the same
  shell launching `vibe` and matches `api_key_env_var` in `config.toml`.
- **Model not found**: Check that `active_model` matches the `alias` field in
  `[[models]]` and that `name` is an exact Kalsenti model ID.
