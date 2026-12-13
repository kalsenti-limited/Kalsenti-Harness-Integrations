# Kalsenti in Continue

Continue (VS Code / JetBrains) configures OpenAI-compatible models in
`config.yaml`.

## Set up

Install Continue from the editor marketplace, then:

1. Open `~/.continue/config.yaml`
   (Windows: `%USERPROFILE%\.continue\config.yaml`).
2. Merge the model entries from [`config.example.yaml`](config.example.yaml).
3. Set your key where the example reads `${{ secrets.KALSENTI_API_KEY }}` —
   either add `KALSENTI_API_KEY` to Continue's secrets store, or paste the key
   directly in your local file.
4. Reload the editor and choose the model in Continue's dropdown.

## Notes

- Use exact model IDs from `https://kalsenti.ai/api/models`.
- `apiBase` must include `/v1` (`https://gateway.kalsenti.ai/v1`).

## Troubleshooting

- **Model does not appear**: Check YAML indentation — each entry must sit under
  the top-level `models:` list.
- **401 / auth error**: Confirm `KALSENTI_API_KEY` exists in Continue's secrets
  store if you kept `${{ secrets.KALSENTI_API_KEY }}`.
