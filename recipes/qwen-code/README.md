# Kalsenti in Qwen Code

Qwen Code reaches Kalsenti through its OpenAI provider settings: the auth type
stays `openai` and the model entry points at the Kalsenti gateway. Tested with
Qwen Code 0.28.0.

## Install

Requires Node.js 22+:

```bash
npm install -g @qwen-code/qwen-code@latest
```

## Set up

1. Export your key:

   ```bash
   # macOS / Linux
   export KALSENTI_API_KEY=sk-kalsenti-...
   # Windows (PowerShell)
   $env:KALSENTI_API_KEY = "sk-kalsenti-..."
   ```

2. Merge [`settings.example.json`](settings.example.json) into
   `~/.qwen/settings.json` (Windows: `%USERPROFILE%\.qwen\settings.json`).
3. Start `qwen`. The model in `model.name` is selected automatically; add more
   entries under `modelProviders.openai` and switch with `/model`.

```json
{
  "security": { "auth": { "selectedType": "openai" } },
  "model": { "name": "deepseek-v4-1-flash" },
  "modelProviders": {
    "openai": [
      {
        "id": "deepseek-v4-1-flash",
        "name": "DeepSeek V4.1 Flash",
        "wireApi": "chat-completions",
        "envKey": "KALSENTI_API_KEY",
        "baseUrl": "https://gateway.kalsenti.ai/v1",
        "generationConfig": { "contextWindowSize": 1000000 }
      }
    ]
  }
}
```

## Notes

- Use exact model IDs from `https://kalsenti.ai/api/models`.
- A second entry with `"wireApi": "responses"` at the same `baseUrl` is
  supported.
- `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL` environment variables
  also work as a quick alternative to `settings.json`.

## Troubleshooting

- **Prompted to sign in / "no auth type selected" / crash on startup**: Check
  that `security.auth.selectedType` is `"openai"` — custom IDs crash Qwen Code
  0.28.0.
- **401 / auth error**: Confirm `KALSENTI_API_KEY` is exported in the same shell
  that starts `qwen`.
