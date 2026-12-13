# Kalsenti for OpenCode 2

Adds Kalsenti as a provider in OpenCode 2 (`plugins` config key and
`Plugin.define` SDK), with browser PKCE sign-in and live model catalog updates.

For OpenCode 1.x (shipping CLI 1.x and OpenCode Desktop), use
[`../opencode-v1`](../opencode-v1) instead. Do not load both.

## Install

```bash
opencode plugin add "git+https://github.com/kalsenti-limited/Kalsenti-Harness-Integrations.git#main::path:opencode"
```

For local development:

```bash
opencode plugin add /path/to/Kalsenti-Harness-Integrations/opencode
```

## Sign in

Run `/connect`, choose **Kalsenti**, and complete the browser flow. The issued
API key is stored as an OpenCode integration credential and can be managed or
revoked in the Kalsenti dashboard.

For non-interactive use, export `KALSENTI_API_KEY` before starting OpenCode.

## Models

The plugin fetches the catalog at startup and refreshes it every six hours. When
`KALSENTI_API_KEY` is set, the request authenticates as that key so private
grants and account pricing are included. Without a key, it fetches the public
catalog. Models without published context or output limits are omitted.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `KALSENTI_API_KEY` | — | Existing key for non-interactive use and authenticated catalog fetches |
| `KALSENTI_SITE` | `https://kalsenti.ai` | Site and OAuth origin |
| `KALSENTI_GATEWAY_URL` | `https://gateway.kalsenti.ai/v1` | OpenAI-compatible gateway URL |
| `KALSENTI_OPENCODE_CLIENT_ID` | `oa_opencode` | OAuth client ID (local testing) |

## Troubleshooting

- **Plugin fails to load on OpenCode 1.x / Desktop**: OpenCode 1.x does not
  support `Plugin.define` or the `plugins` config key. Use
  [`../opencode-v1`](../opencode-v1) instead.
- **Port 8788 is already in use**: The OAuth callback is fixed at
  `http://127.0.0.1:8788/callback`. Free port 8788 and retry `/connect`.
- **Empty model list at startup**: If Kalsenti was unreachable when OpenCode
  started, the provider still loads with an empty list and retries on the next
  refresh or restart.

## Development

```bash
cd opencode
bun install
bun test
bunx tsc --noEmit
```
