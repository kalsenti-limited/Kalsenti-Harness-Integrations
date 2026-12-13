# Kalsenti in DeepSeek Harness

DeepSeek Harness (DSH) composes profiles from patch layers. The Kalsenti patch
adds the provider to `llm-pi-ai` and sets it as the agent's default model.
Tested with DSH 0.2.2-rc.1.

## Install

```bash
npm install -g @deepseek-ai/dsh
```

## Set up

1. From a checkout of this repository, create a profile with the patch:

   ```bash
   dsh --profile kalsenti --from-default-profile headless \
     --patch recipes/dsh/cordis.patch.example.yml
   ```

2. Export your key:

   ```bash
   export KALSENTI_API_KEY=sk-kalsenti-...
   ```

3. Run a task:

   ```bash
   dsh --profile kalsenti "explain this repository"
   ```

## Notes

- The patch has two sections: the `llm-pi-ai` provider entry and an
  `agent-default-model` override. Without the second section, the profile keeps
  its built-in `deepseek-official` default and asks for `DEEPSEEK_API_KEY`.
- Use exact model IDs from `https://kalsenti.ai/api/models`. Run
  `node scripts/refresh-catalogs.mjs` to regenerate the patch after a catalog
  change.
- DSH is a fast-moving preview; pin the version you test.

## Troubleshooting

- **`MISSING_CREDENTIAL` asking for `DEEPSEEK_API_KEY`**: The
  `agent-default-model` override is missing from your composed profile. Inspect
  the active config with `dsh --profile kalsenti --dump-config`.
- **401 / auth error**: Verify `KALSENTI_API_KEY` is exported in the same shell.
