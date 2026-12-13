# Kalsenti in Cline

Cline has no provider-plugin API; use its OpenAI Compatible provider.

## Set up

1. Open Cline Settings -> API Configuration.
2. Set API Provider to **OpenAI Compatible**.
3. Base URL: `https://gateway.kalsenti.ai/v1`
4. API Key: your Kalsenti API key.
5. Model ID: `deepseek-v4-1-flash` (or another ID from
   `https://kalsenti.ai/api/models`).
6. Context window: `1000000`; max output: `128000`.
7. Enable **Supports Images** when using a vision-capable model.

## Notes

- Cline stores the key in VS Code's secret storage.
- Because no Kalsenti plugin is installed, model discovery and error handling
  are managed by Cline.

## Troubleshooting

- **401 / invalid key**: Re-paste the key in Cline's API Configuration and
  verify it has not been revoked in the Kalsenti dashboard.
- **Model not found**: Confirm the Model ID matches an exact ID from
  `https://kalsenti.ai/api/models` (or your dashboard for private models) and
  that the Base URL includes `/v1`.
