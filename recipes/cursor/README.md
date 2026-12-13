# Kalsenti in Cursor

Cursor is proprietary and has no provider-plugin API; use its OpenAI-compatible
override.

## Set up

1. Open Cursor Settings -> **Models**.
2. Enable **OpenAI API Key** and paste your Kalsenti key.
3. Enable **Override OpenAI Base URL** and set
   `https://gateway.kalsenti.ai/v1`.
4. Add a custom model with the exact Kalsenti ID, for example
   `deepseek-v4-1-flash`.
5. Disable built-in models that Kalsenti does not serve.

## Notes

- Cursor may still route some built-in features through its own backend; select
  the custom model explicitly for chat and agent requests.

## Troubleshooting

- **Verification fails when saving the key**: Cursor's "Verify" button tests
  against enabled OpenAI model names. Disable default OpenAI models and keep
  only valid Kalsenti model IDs enabled before verifying.
