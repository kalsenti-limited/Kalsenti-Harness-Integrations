# Kalsenti for OpenCode 1.x

Adds Kalsenti to **OpenCode 1.x** (both the 1.x CLI and **OpenCode Desktop**).
Registers the provider, loads the live catalog with prices and limits, and adds
browser PKCE sign-in (`opencode auth login` and Desktop's provider connect
screen).

For OpenCode 2 (`plugins` config key and `Plugin.define`), use
[`../opencode`](../opencode) instead. Do not load both.

## Install

Add the directory to your global OpenCode config
(`~/.config/opencode/opencode.json` or `opencode.jsonc`). OpenCode Desktop reads
the same file:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["/path/to/Kalsenti-Harness-Integrations/opencode-v1"]
}
```

Verify that the models load:

```bash
opencode models kalsenti
```

## Sign in

```bash
opencode auth login kalsenti
```

In OpenCode Desktop, connect Kalsenti from the provider settings screen. The
issued key is a normal Kalsenti API key and can be managed or revoked in the
Kalsenti dashboard.

For non-interactive use, export `KALSENTI_API_KEY` before starting OpenCode.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `KALSENTI_API_KEY` | — | Adds a key to provider config (skips login) and authenticates catalog fetches |
| `KALSENTI_SITE` | `https://kalsenti.ai` | Site and OAuth origin |
| `KALSENTI_GATEWAY_URL` | `https://gateway.kalsenti.ai/v1` | OpenAI-compatible gateway URL |
| `KALSENTI_CATALOG_URL` | `https://kalsenti.ai/api/models` | Model catalog endpoint |
| `KALSENTI_OPENCODE_CLIENT_ID` | `oa_opencode` | OAuth client ID (local testing) |
| `KALSENTI_DEBUG` | — | Set to any non-empty value to log registered model count |

## Troubleshooting

- **Provider does not appear**: Confirm you used `"plugin"` (singular) in
  `~/.config/opencode/opencode.json`, not `"plugins"` (which OpenCode 1.x
  ignores). Restart OpenCode Desktop after editing the config.
- **Port 8788 is already in use**: The OAuth callback is fixed at
  `http://127.0.0.1:8788/callback`. Stop the process on port 8788 and retry
  login.
- **No models listed**: Check that `https://kalsenti.ai/api/models` is reachable
  from your machine. Run with `KALSENTI_DEBUG=1` to see registration logs.

## Development

```bash
cd opencode-v1
bun install
bun test
bunx tsc --noEmit
```
