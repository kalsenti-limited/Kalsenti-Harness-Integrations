# Kalsenti in VS Code

There are two different integration surfaces:

- **Cline, Roo Code, Continue** are VS Code extensions with their own provider
  configuration. Use the recipes in this repository; no Kalsenti extension is
  needed.
- **VS Code's native Language Model Chat Provider API** lets an extension add a
  model provider to Copilot Chat and to extensions that consume the VS Code LM
  API. That requires a full extension with streaming and tool-call translation.

This repository does not ship a native `LanguageModelChatProvider` extension.
The API is substantial and versioned with VS Code; the OpenAI-compatible
extension recipes above are the maintained path. A native provider extension
would need its own Marketplace identity, SecretStorage login, and a full
request/response adapter.
