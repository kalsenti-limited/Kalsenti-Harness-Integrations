# Kalsenti in Avante.nvim (Neovim)

`avante.nvim` supports custom OpenAI-compatible providers via
`__inherited_from = "openai"`.

## Set up

1. Merge [`avante.example.lua`](avante.example.lua) into your `lazy.nvim`
   plugin spec (for example `~/.config/nvim/lua/plugins/avante.lua`).
2. Export your key before launching Neovim:

   ```bash
   # macOS / Linux
   export KALSENTI_API_KEY=sk-kalsenti-...
   # Windows (PowerShell)
   $env:KALSENTI_API_KEY = "sk-kalsenti-..."
   ```

3. Restart Neovim and open Avante with `:AvanteAsk`.

## Notes

- `api_key_name` is the environment variable name (`KALSENTI_API_KEY`), not the
  literal key string.
- Use exact model IDs from `https://kalsenti.ai/api/models`.

## Troubleshooting

- **401 / missing key**: Confirm `KALSENTI_API_KEY` is exported in the shell
  that starts `nvim` (check `:echo $KALSENTI_API_KEY` inside Neovim).
- **Unknown option warning**: Keep request body fields like `max_tokens` inside
  `extra_request_body`.
