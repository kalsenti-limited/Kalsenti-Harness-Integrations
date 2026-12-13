# Kalsenti in Roo Code

Roo Code uses the same OpenAI Compatible provider fields as Cline.

## Set up

1. Open Roo Code Settings -> Providers -> **OpenAI Compatible**.
2. Base URL: `https://gateway.kalsenti.ai/v1`
3. API Key: your Kalsenti key.
4. Model ID: `deepseek-v4-1-flash` (or another ID from
   `https://kalsenti.ai/api/models`).
5. Context window: `1000000`; max output tokens: `128000`.
6. Enable image support when using a vision-capable model.

## Notes

- Roo Code's VS Code LM API provider is separate and expects a native VS Code
  language-model extension rather than a config recipe.

## Troubleshooting

- **401 / invalid key**: Re-paste the key in Roo Code's provider settings and
  verify it is active on the Kalsenti dashboard.
- **Model not found**: Check that the Base URL includes `/v1` and that Model ID
  matches an exact ID from `https://kalsenti.ai/api/models`.
