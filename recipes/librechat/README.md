# Kalsenti in LibreChat

LibreChat is a self-hosted chat UI. Custom endpoints in `librechat.yaml` accept
any OpenAI-compatible gateway or native Anthropic Messages.

## Install

```bash
git clone https://github.com/LibreChat-AI/LibreChat.git
cd LibreChat
cp .env.example .env
docker compose up -d
```

## Set up

1. Copy [`librechat.example.yaml`](librechat.example.yaml) to `librechat.yaml`
   in the LibreChat repo root.
2. Set `KALSENTI_API_KEY` in `.env` (referenced as `${KALSENTI_API_KEY}` in the
   YAML).
3. Copy `docker-compose.override.yml.example` to `docker-compose.override.yml`
   and uncomment the `librechat.yaml` volume mount.
4. Restart the containers:

   ```bash
   docker compose down && docker compose up -d
   ```

5. Open `http://localhost:3080` and choose the **Kalsenti** endpoint.

```yaml
endpoints:
  custom:
    - name: 'Kalsenti'
      apiKey: '${KALSENTI_API_KEY}'
      baseURL: 'https://gateway.kalsenti.ai/v1'
      models:
        default: ['deepseek-v4-1-flash']
        fetch: true
      titleConvo: true
      titleModel: 'deepseek-v4-1-flash'
      modelDisplayLabel: 'Kalsenti'
```

## Notes

- `models.fetch: true` pulls IDs from the gateway; list exact IDs from
  `https://kalsenti.ai/api/models` under `default` as the fallback.
- Set `apiKey: 'user_provided'` to let each user paste their own key in the UI.
- For Anthropic Messages, add `provider: 'anthropic'`, set `baseURL` to
  `https://gateway.kalsenti.ai`, and list models explicitly (`fetch` is ignored).

## Troubleshooting

- **Kalsenti endpoint does not appear**: Run `docker compose logs api` to check
  for YAML syntax errors and confirm `librechat.yaml` is mounted in
  `docker-compose.override.yml`.
- **401 / auth error**: Verify `KALSENTI_API_KEY` is set in `.env` and that you
  recreated the container (`docker compose down && docker compose up -d`), not
  just restarted it.
