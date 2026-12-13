# Kalsenti in Factory droid

Factory droid loads BYOK models from `customModels` in
`~/.factory/settings.json`; keys stay local. The same list can be edited via
`/model` -> Manage custom models.

## Install

```bash
# macOS / Linux
curl -fsSL https://app.factory.ai/cli | sh
# Windows (PowerShell)
irm https://app.factory.ai/cli/windows | iex
```

## Set up

1. Merge `customModels` from [`settings.example.json`](settings.example.json)
   into `~/.factory/settings.json`.
2. Export your key (`apiKey` supports `${VAR}` expansion):

   ```bash
   export KALSENTI_API_KEY=sk-kalsenti-...
   ```

3. Run `droid` and select the model under **Custom Models** in `/model`.

```json
{
  "customModels": [
    {
      "model": "deepseek-v4-1-flash",
      "displayName": "DeepSeek V4.1 Flash",
      "baseUrl": "https://gateway.kalsenti.ai/v1",
      "apiKey": "${KALSENTI_API_KEY}",
      "provider": "generic-chat-completion-api",
      "maxOutputTokens": 128000,
      "maxContextLimit": 1000000
    }
  ]
}
```

## Notes

- Use exact IDs from `https://kalsenti.ai/api/models`.
- For Anthropic Messages, set `baseUrl` to `https://gateway.kalsenti.ai`,
  `"provider": "anthropic"`, and `"authMode": "bearer"`.
- `apiKeyHelper` can run a command to supply credentials instead of an env var.

## Troubleshooting

- **Model does not appear**: Edit `~/.factory/settings.json`, not the legacy
  `config.json` — once settings are migrated, changes to `config.json` are
  ignored.
- **401 / auth error**: Check that `KALSENTI_API_KEY` is exported in the shell
  launching `droid`.
