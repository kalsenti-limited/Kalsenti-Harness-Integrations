# Kalsenti in Pi

Pi reads custom providers from `models.json`. The example lists every public
Kalsenti model with its published limits and prices. Tested with Pi 0.73.1.

## Install

```bash
npm install -g @mariozechner/pi-coding-agent
```

## Set up

1. Copy [`models.example.json`](models.example.json) to
   `~/.pi/agent/models.json`
   (Windows: `%USERPROFILE%\.pi\agent\models.json`).
2. Export your key:

   ```bash
   export KALSENTI_API_KEY=sk-kalsenti-...
   ```

3. Run Pi:

   ```bash
   pi --provider kalsenti --model deepseek-v4-1-flash
   ```

   Or select a model in the TUI with `/model`.

## Notes

- The `apiKey` field in `models.json` is the **name** of the environment
  variable (`KALSENTI_API_KEY`), not `$KALSENTI_API_KEY` — Pi resolves the
  variable name itself. A value starting with `!` runs a shell command instead.
- Use exact model IDs from `https://kalsenti.ai/api/models`. Run
  `node scripts/refresh-catalogs.mjs` to regenerate `models.example.json` after
  a catalog change.

## Troubleshooting

- **Invalid API key**: Confirm `KALSENTI_API_KEY` is exported in the same
  terminal that launches `pi`, and that `apiKey` in `models.json` is
  `"KALSENTI_API_KEY"` (without a leading `$`).
