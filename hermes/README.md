# Kalsenti for Hermes Agent

Adds Kalsenti as a model provider in Hermes Agent. Tested with `hermes-agent`
0.19.0.

## Install

Copy the `kalsenti` folder into your Hermes profile's model-providers directory:

```bash
mkdir -p ~/.hermes/plugins/model-providers
cp -r hermes/kalsenti ~/.hermes/plugins/model-providers/
```

If you use a custom `HERMES_HOME`, copy into
`$HERMES_HOME/plugins/model-providers/` instead. Restart a running gateway if
the provider does not appear immediately.

## Sign in

```bash
hermes auth add kalsenti
```

Paste a Kalsenti API key when prompted. For non-interactive use:

```bash
export KALSENTI_API_KEY=sk-kalsenti-...
```

Then select a model:

```bash
hermes model
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `KALSENTI_API_KEY` | — | API key for non-interactive use |
| `KALSENTI_GATEWAY_URL` | `https://gateway.kalsenti.ai/v1` | OpenAI-compatible gateway URL override |

## Notes

- The fallback list in `kalsenti/__init__.py` covers the public catalog and is
  refreshed by `node scripts/refresh-catalogs.mjs`. Hermes's live `/models`
  probe lists all models your key can access, including private models.
- Hermes's provider API does not expose per-token pricing; see
  `https://kalsenti.ai/pricing` for current rates.

## Verify

```bash
python -m py_compile hermes/kalsenti/__init__.py
hermes doctor
hermes model
```

## Troubleshooting

- **Provider not listed in `hermes model`**: Confirm the folder path is
  `~/.hermes/plugins/model-providers/kalsenti/` containing both `plugin.yaml`
  and `__init__.py` (not nested an extra level deep), then restart Hermes.
- **401 / health check fails in `hermes doctor`**: Verify `KALSENTI_API_KEY` is
  exported in the same shell or saved via `hermes auth add kalsenti`, and that
  the key is active in the Kalsenti dashboard.
