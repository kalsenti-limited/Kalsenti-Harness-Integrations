# Kalsenti in GitHub Copilot CLI

Copilot CLI loads BYOK providers from `providers.json`. It requires a GitHub
Copilot sign-in, and the chosen model must support tool calling and streaming.

## Install

Requires Node.js 22+:

```bash
npm install -g @github/copilot
```

## Set up

1. Run `copilot` once and sign in with `/login` (your GitHub Copilot
   subscription).
2. Copy [`providers.example.json`](providers.example.json) to
   `~/.copilot/providers.json`, merging with any existing entries.
3. Replace `sk-kalsenti-REPLACE` with your Kalsenti key. Values are literal
   text — `$KALSENTI_API_KEY` is not expanded — so keep the file private.
4. Restart the CLI, then run `copilot --model kalsenti/deepseek-v4-1-flash` or
   switch with `/model`.

```json
{
  "providers": [
    {
      "name": "kalsenti",
      "type": "openai",
      "baseUrl": "https://gateway.kalsenti.ai/v1",
      "apiKey": "sk-kalsenti-REPLACE"
    }
  ],
  "models": [
    {
      "id": "deepseek-v4-1-flash",
      "provider": "kalsenti",
      "maxPromptTokens": 1000000,
      "maxOutputTokens": 128000
    }
  ]
}
```

## Notes

- Use exact IDs from `https://kalsenti.ai/api/models`.
- Add `"wireApi": "responses"` to the provider to use the OpenAI Responses API.
- For Anthropic Messages, use `"type": "anthropic"` with `baseUrl`
  `https://gateway.kalsenti.ai` (no `/v1`).

## Troubleshooting

- **Model missing from the picker**: Check that each model's `provider` matches
  the provider `name` (`"kalsenti"`), verify the JSON is valid, and restart the
  CLI.
- **401 / auth error**: Make sure `apiKey` contains the actual key string rather
  than `$KALSENTI_API_KEY`.
