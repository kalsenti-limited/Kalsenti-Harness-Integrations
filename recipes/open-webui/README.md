# Kalsenti in Open WebUI

Open WebUI connects natively to any OpenAI-compatible gateway, either through
the Admin UI or environment variables.

## Set up (Docker)

Pass Kalsenti as the OpenAI-compatible endpoint when launching Open WebUI:

```bash
docker run -d -p 3000:8080 \
  -e OPENAI_API_BASE_URL=https://gateway.kalsenti.ai/v1 \
  -e OPENAI_API_KEY="$KALSENTI_API_KEY" \
  -v open-webui:/app/backend/data \
  --name open-webui \
  ghcr.io/open-webui/open-webui:main
```

## Set up (Admin UI)

If Open WebUI is already running:

1. Open **Admin Panel -> Settings -> Connections**.
2. Under **OpenAI API**, add a new connection:
   - **URL**: `https://gateway.kalsenti.ai/v1`
   - **API Key**: your Kalsenti API key
3. Click the verify icon to confirm the connection, then **Save**.
4. Your Kalsenti models appear automatically in the model selector.

## Notes

- Open WebUI fetches available models from `/v1/models`, including any private
  models granted to your key.

## Troubleshooting

- **Models do not appear**: Click the refresh icon next to the OpenAI
  connection in Admin Panel -> Settings -> Connections, and confirm the URL
  ends with `/v1`.
- **401 / unauthorized**: Check that `KALSENTI_API_KEY` was set before running
  `docker run` (or re-paste the key in the Connections UI).
