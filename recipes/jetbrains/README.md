# Kalsenti in JetBrains IDEs

JetBrains AI Assistant (IntelliJ IDEA, PyCharm, WebStorm, Rider, GoLand, etc.)
supports third-party OpenAI-compatible providers directly in IDE settings.

## Set up

1. Open **Settings** (`Ctrl+Alt+S` on Windows/Linux, `Cmd+,` on macOS).
2. Navigate to **Tools -> AI Assistant -> Providers & API keys**.
3. Under **Third-party AI providers**, choose **OpenAI-compatible** (not the
   plain OpenAI option).
4. Enter:
   - **URL**: `https://gateway.kalsenti.ai/v1`
   - **API Key**: your Kalsenti API key
   - Enable **Tool Calling** if available.
5. Click **Test Connection** to verify the IDE reaches the gateway.
6. Under **Model Assignment**, choose a Kalsenti model (for example
   `deepseek-v4-1-flash`) for Core features and Chat, and adjust the context
   window as needed.

## Notes

- Use exact model IDs from `https://kalsenti.ai/api/models`.
- You can also use Kalsenti inside JetBrains via the
  [Continue](../continue/README.md) plugin.

## Troubleshooting

- **No custom URL field shown**: Make sure you selected **OpenAI-compatible**
  rather than the native OpenAI provider.
- **Test Connection fails with 401**: Verify the API key is active on the
  Kalsenti dashboard and that the URL ends with `/v1`.
