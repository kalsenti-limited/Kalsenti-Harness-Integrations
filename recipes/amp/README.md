# Kalsenti in Amp

Amp routes models through Custom URL connections. Requests are sent from Amp's
own servers, so the gateway must be publicly reachable.

## Install

```bash
# macOS / Linux
curl -fsSL https://ampcode.com/install.sh | bash
# Windows (PowerShell)
irm https://ampcode.com/install.ps1 | iex
```

## Set up

1. Sign in to Amp (`amp login`).
2. Open Settings -> **Model Routing** -> Add Provider -> **Custom URL**.
3. Set Base URL to `https://gateway.kalsenti.ai/v1`, API format to
   `chat-completions`, and paste your Kalsenti API key.
4. Set Models mapping to `*/*` (or map exact IDs, e.g.
   `kalsenti/deepseek-v4-1-flash -> deepseek-v4-1-flash`) and give the
   connection top priority.
5. Verify from the CLI:

```bash
amp config model-providers list --json
amp config model-providers test <connection-id>
amp config model-providers check-access --provider-model <provider>/deepseek-v4-1-flash
```

## Notes

- Use exact IDs from `https://kalsenti.ai/api/models`.
- The `responses` format uses the same base URL (`https://gateway.kalsenti.ai/v1`).
  `anthropic-messages` uses `https://gateway.kalsenti.ai` (no `/v1`). Both send
  `Authorization: Bearer <key>`.
- Custom URL connections use a static key; there is no OAuth refresh.

## Troubleshooting

- **Model does not appear**: Amp requires explicit token limits for custom
  models. Set **Model Metadata Overrides** (Input/Output tokens, Tools = Yes) on
  the connection in Amp's web settings.
- **Connection test fails with 401**: Confirm the API key is active on the
  Kalsenti dashboard and has access to the mapped model ID.
