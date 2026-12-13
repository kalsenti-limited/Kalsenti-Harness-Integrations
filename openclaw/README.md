# Kalsenti for OpenClaw

Adds Kalsenti as an OpenClaw model provider with the public catalog's models,
context limits, and prices. Tested with OpenClaw 2026.11.5.

## Install

From a checkout of this repository:

```bash
openclaw plugins install --link ./openclaw --force --accept-capabilities
```

The `--force` and `--accept-capabilities` flags confirm you trust the local
source and accept the provider capability; without them the install stops.

Restart the Gateway, or run `openclaw plugins reload kalsenti`, if changes do
not apply live.

## Configure

Save a Kalsenti API key:

```bash
openclaw models auth paste-api-key --provider kalsenti
```

Alternatively, set `KALSENTI_API_KEY` in the Gateway's environment — the plugin
references it as an env secret rather than storing a literal key.

Then select a Kalsenti model in OpenClaw's model picker.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `KALSENTI_API_KEY` | — | API key resolved from the Gateway environment |
| `KALSENTI_GATEWAY_URL` | `https://gateway.kalsenti.ai/v1` | OpenAI-compatible gateway URL override |

## Notes

- The catalog is declarative in `openclaw.plugin.json`. Run
  `node scripts/refresh-catalogs.mjs` from the repo root after Kalsenti adds or
  updates models.
- Private models are not listed in the public manifest. A key with access can
  still call a private model by exact ID where OpenClaw accepts a custom model
  reference.
- OpenClaw's plugin API is experimental; pin the host version you test.

## Troubleshooting

- **Install stops at capability prompt**: Include `--force --accept-capabilities`
  when installing from a local path.
- **`openclaw plugins validate` rejects the plugin**: `plugins validate` checks
  tool/feature authoring metadata and rejects provider-only plugins by design.
  Use `openclaw plugins inspect --runtime` instead to verify `kalsenti` is
  loaded.
- **401 / auth errors**: Check that either `openclaw models auth paste-api-key --provider kalsenti`
  was run or `KALSENTI_API_KEY` is present in the Gateway process environment
  (not only in a separate shell).
