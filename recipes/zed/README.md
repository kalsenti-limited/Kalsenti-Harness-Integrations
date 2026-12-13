# Kalsenti in Zed

Zed's `openai_compatible` language-model settings add Kalsenti to the assistant
panel with every public model listed.

## Set up

1. Open Zed settings (`Cmd+,` on macOS / `Ctrl+,` on Linux and Windows).
2. Merge the `language_models` block from
   [`settings.example.json`](settings.example.json) into your settings.
3. In the assistant panel, pick **kalsenti** as the provider and paste your
   Kalsenti API key when prompted. Zed stores the key in its own credential
   store, not in `settings.json`.

## Notes

- The example lists every public model with its context window and output
  limit. Run `node scripts/refresh-catalogs.mjs` to regenerate it after a
  catalog change.
- Use exact model IDs from `https://kalsenti.ai/api/models`.

## Troubleshooting

- **Provider does not appear in the assistant panel**: Check that your
  `settings.json` is valid JSON — a syntax error makes Zed ignore the block.
- **401 / auth error**: Re-enter the Kalsenti key in Zed's assistant settings
  and verify the key is still active on the Kalsenti dashboard.
