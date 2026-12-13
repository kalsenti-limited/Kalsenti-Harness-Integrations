# Kalsenti for Oh My Pi

Adds Kalsenti as a model provider in Oh My Pi with browser PKCE sign-in, live
catalog prices and limits, and expiry notices.

## Install

Requires Oh My Pi 18.22.1 or newer. The extension has zero runtime dependencies.

Install directly from GitHub:

```bash
omp install "git+https://github.com/kalsenti-limited/Kalsenti-Harness-Integrations.git#main"
```

Or install from a local checkout:

```bash
omp install ./omp
```

Or load for a single command without installing:

```bash
omp --extension ./omp/src/index.ts models kalsenti
```

After installing, restart Oh My Pi (or run `/reload` if your version supports
it). To uninstall:

```bash
omp uninstall @kalsenti/omp-extension
```

## Sign in

```bash
omp login kalsenti
```

Oh My Pi opens the Kalsenti authorization page. Sign in and approve the API key,
then return to the terminal. The key is stored as a normal Oh My Pi provider
credential and can be renamed, budgeted, or revoked in the Kalsenti dashboard.

Without a stored login or `KALSENTI_API_KEY`, Kalsenti appears locked in the
model picker and selecting it starts the login flow.

For non-interactive setups, set an existing key instead:

```bash
export KALSENTI_API_KEY=sk-kalsenti-...
```

A stored login takes precedence over `KALSENTI_API_KEY`.

## Models

```bash
omp models kalsenti
omp models kalsenti --json
```

Refresh the cached catalog after Kalsenti updates models or prices:

```bash
omp models refresh
```

When a key is present, the plugin sends it to `/api/models`, so the list
includes public models plus any private models granted to that account or tag,
at that account's prices, narrowed to what the key may call. Without a key, it
lists the public catalog. Models without published context or output limits are
omitted.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `KALSENTI_API_KEY` | — | Existing key for non-interactive use |
| `KALSENTI_SITE` | `https://kalsenti.ai` | Site and OAuth origin (local testing) |
| `KALSENTI_GATEWAY_URL` | `https://gateway.kalsenti.ai/v1` | OpenAI-compatible gateway URL |
| `KALSENTI_OAUTH_CLIENT_ID` | `oa_omp_extension` | OAuth client ID (local testing) |

## Troubleshooting

- **Extension fails to load after upgrading from an older version**: Reinstall
  the extension so Oh My Pi picks up the zero-dependency version:
  ```bash
  omp uninstall @kalsenti/omp-extension
  omp install ./omp
  ```
- **Port 8787 is already in use**: The OAuth callback is fixed at
  `http://127.0.0.1:8787/callback` because Kalsenti matches redirect URIs
  strictly. Stop the process listening on port 8787 and run `/login kalsenti`
  again.
- **`401` / expired or revoked key**: Interactive sessions show a warning
  (`Kalsenti sign-in expired or was revoked. Run /login kalsenti.`) at most once
  per minute. Run `/login kalsenti` to issue a new key, or update
  `KALSENTI_API_KEY`.

## Development

```bash
cd omp
bun install
bun test
bunx tsc --noEmit
```

The extension is TypeScript loaded directly by Oh My Pi; there is no build step.
