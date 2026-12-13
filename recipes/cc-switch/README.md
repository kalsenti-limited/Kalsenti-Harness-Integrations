# Kalsenti in CC Switch

CC Switch manages provider configs for Claude Code, Codex, OpenCode and
other agents. Kalsenti ships a per-user import link: one click writes the
provider config with your key already filled in.

## The easy way

Open the [Integrations page](https://kalsenti.ai/dashboard/integrations) on
the Kalsenti dashboard, pick your app, and click **1-click setup in CC
Switch**. The link carries your own key — don't share it.

## From a script

`make-link.mjs` builds the same link:

```bash
node make-link.mjs --app claude --key sk-kalsenti-… [--model deepseek-v4-1-flash]
```

Supported apps: `claude`, `codex`, `opencode`, `openclaw`, `hermes`, `pi`.
The link uses the documented `ccswitch://v1/import` scheme; CC Switch shows
the import for confirmation before writing anything.

Run it on your own machine after login. The key rides in the URL, so never
put a generated link in a public page, log or repository.