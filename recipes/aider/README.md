# Kalsenti in Aider

Aider speaks OpenAI Chat Completions.

## Set up

Add this to `~/.aider.conf.yml` (or pass the equivalent CLI flags):

```yaml
openai-api-base: https://gateway.kalsenti.ai/v1
openai-api-key: env:KALSENTI_API_KEY
model: openai/deepseek-v4-1-flash
```

Export your key before running `aider`:

```bash
export KALSENTI_API_KEY=sk-kalsenti-...
```

## Notes

- `env:KALSENTI_API_KEY` reads the key at runtime so you do not have to store
  the key in the YAML file.
- The `openai/` prefix selects Aider's OpenAI-compatible client while
  `openai-api-base` routes requests to Kalsenti.

## Troubleshooting

- **401 / authentication error**: Check that `KALSENTI_API_KEY` is exported in
  the same terminal you start `aider` from.
- **Model not found**: Confirm the model ID includes the `openai/` prefix and
  matches an ID from `https://kalsenti.ai/api/models`.
