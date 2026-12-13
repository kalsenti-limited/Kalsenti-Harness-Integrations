# Kalsenti in CodeCompanion.nvim (Neovim)

`codecompanion.nvim` connects to Kalsenti by extending its built-in
`openai_compatible` adapter.

## Set up

1. Merge [`codecompanion.example.lua`](codecompanion.example.lua) into your
   `lazy.nvim` plugin spec (for example
   `~/.config/nvim/lua/plugins/codecompanion.lua`).
2. Export your key before launching Neovim:

   ```bash
   # macOS / Linux
   export KALSENTI_API_KEY=sk-kalsenti-...
   # Windows (PowerShell)
   $env:KALSENTI_API_KEY = "sk-kalsenti-..."
   ```

3. Restart Neovim and open a chat buffer with `:CodeCompanionChat`.

## Notes

- `env.url` is `https://gateway.kalsenti.ai` (no `/v1` suffix) because
  CodeCompanion's `openai_compatible` adapter appends `/v1/chat/completions`.
- `env.api_key` takes the environment variable name (`KALSENTI_API_KEY`).
- Use exact model IDs from `https://kalsenti.ai/api/models`.

## Troubleshooting

- **404 Not Found**: Check that `env.url` does not already include `/v1`.
- **401 / auth error**: Confirm `:echo $KALSENTI_API_KEY` prints your key
  inside Neovim.
