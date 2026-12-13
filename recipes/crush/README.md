# Kalsenti in Crush

Crush configures providers through a `crushrc` file with built-in commands. It
speaks OpenAI Chat Completions, OpenAI Responses, and Anthropic Messages.

## Install

```bash
npm install -g @charmland/crush
```

## Set up

1. Copy [`crushrc.example`](crushrc.example) to `~/.config/crush/crushrc`
   (Windows: `%USERPROFILE%\.config\crush\crushrc`).
2. Export your key:

   ```bash
   export KALSENTI_API_KEY=sk-kalsenti-...
   ```

3. Run `crush`; the config executes at startup and selects the model.

```bash
provider add kalsenti --type completions \
  --base-url "https://gateway.kalsenti.ai/v1" \
  --api-key "$KALSENTI_API_KEY" \
  --discover-models
model add kalsenti/deepseek-v4-1-flash --name "DeepSeek V4.1 Flash" \
  --context-window 1000000 --default-max-tokens 128000
model large kalsenti/deepseek-v4-1-flash
```

## Notes

- Use exact model IDs from `https://kalsenti.ai/api/models`; `model small` sets
  the fast-model slot.
- For OpenAI Responses, use `--type responses`. For Anthropic Messages, use
  `--type messages` with `--base-url "https://gateway.kalsenti.ai"` (no `/v1`).
- Optional `--price-input` / `--price-output` flags take dollars per 1M tokens
  (catalog micro-dollars divided by `1,000,000`).

## Troubleshooting

- **Provider missing or empty key**: A project-local `./.crushrc` overrides the
  global `~/.config/crush/crushrc`, and an unset `$KALSENTI_API_KEY` leaves the
  key empty.
