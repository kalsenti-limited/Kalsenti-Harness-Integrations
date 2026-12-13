# Kalsenti in OpenHands

OpenHands connects to models through LiteLLM, so any OpenAI-compatible endpoint
works via the LLM settings. The chosen model must support tool calling.

## Install

Requires Node.js 24+ and `uv`:

```bash
npm install -g @openhands/agent-canvas
agent-canvas
```

## Set up

1. Open `http://localhost:8000` and go to Settings -> **LLM**.
2. Enable **Advanced** options.
3. Custom Model: `openai/deepseek-v4-1-flash`
4. Base URL: `https://gateway.kalsenti.ai/v1`
5. API Key: your Kalsenti key.
6. Save and start a conversation.

```text
Settings -> LLM -> Advanced:
  Custom Model = openai/deepseek-v4-1-flash
  Base URL     = https://gateway.kalsenti.ai/v1
  API Key      = sk-kalsenti-REPLACE
```

## Notes

- Use the exact ID from `https://kalsenti.ai/api/models`, prefixed with
  `openai/`.
- Self-hosted V1 deployments can set `LLM_MODEL` and `LLM_API_KEY` via
  environment variables; configure Base URL in the Settings UI.

## Troubleshooting

- **Requests fail or route to the wrong provider**: Confirm the model name
  starts with `openai/` (LiteLLM selects the OpenAI-compatible adapter from
  that prefix) and that the Base URL ends with `/v1`.
