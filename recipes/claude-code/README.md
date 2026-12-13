# Kalsenti in Claude Code

Claude Code speaks the Anthropic Messages protocol, which the Kalsenti gateway
supports natively. No Anthropic subscription is needed. Tested with Claude Code
2.1.9.

## Install

```bash
npm install -g @anthropic-ai/claude-code
```

## Set up

Either merge [`settings.example.json`](settings.example.json) into
`~/.claude/settings.json` (Windows: `%USERPROFILE%\.claude\settings.json`),
replacing `sk-kalsenti-REPLACE` with your key, or export the variables in your
shell:

```bash
export ANTHROPIC_BASE_URL=https://gateway.kalsenti.ai
export ANTHROPIC_AUTH_TOKEN=sk-kalsenti-...
export ANTHROPIC_MODEL=deepseek-v4-1-flash
export ANTHROPIC_SMALL_FAST_MODEL=deepseek-v4-1-flash
```

Then run `claude`. Usage is billed to your Kalsenti balance.

## Notes

- The base URL has **no `/v1`**; Claude Code appends its own paths.
- The `ANTHROPIC_DEFAULT_*` entries in `settings.example.json` map the
  `sonnet`/`opus`/`haiku` aliases onto Kalsenti models so `/model sonnet` keeps
  working.
- If you use CC Switch, the Kalsenti dashboard's Integrations page can generate
  a 1-click import link with your key pre-filled.

## Troubleshooting

- **401 / invalid token**: Verify `ANTHROPIC_AUTH_TOKEN` is set in the same
  terminal you run `claude` from (or in `~/.claude/settings.json`), and confirm
  the key is still active on the Kalsenti dashboard.
- **404 on requests**: Check that `ANTHROPIC_BASE_URL` does not end in `/v1`.
