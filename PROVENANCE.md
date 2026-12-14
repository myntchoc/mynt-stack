# Provenance

Reviewed 2026-12-14. The source revision, MIT license and modification notice
travel with the plugin. [Upstream](UPSTREAM.md) identifies the exact snapshot.
The [architecture review](ARCHITECTURE.md) records the initial checkout and design decisions.

## Local model choices

The profile names and effort settings are project defaults. The task mapping
is a working assumption. Picker observations describe the account tested on
the review date. No ranking or performance advantage has been established.

| Profile | Model | Effort | Reason |
| --- | --- | --- | --- |
| routine | gpt-6.2-sol | medium | Everyday coding, the observed picker default and its default effort. |
| complex | gpt-6.3-astra | high | Cross-service investigation, architecture or research. High is a local choice for harder tasks. The observed picker default was low. |

Profiles affect new launcher sessions only.
If the preferred choice is unavailable, the launcher tries the profile model,
the provider's default and then the first compatible picker entry.
A user pin takes priority when compatible. Subagents inherit the active session
unless the user and host permit alternatives. Both profiles use the same prompt.

## Official documentation and guidance

- For general recommendations, see [Codex model guidance](https://learn.chatgpt.com/docs/models) and [subagent guidance](https://learn.chatgpt.com/docs/agent-configuration/subagents).
- [gpt-6.2-sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol) and [gpt-6.3-astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) supply API limits, modalities, tool support, service tiers, example RPM/TPM limits and [standard pricing](https://developers.openai.com/api/docs/pricing). The catalog records only these two models. Account limits can vary.
- [Codex app server](https://learn.chatgpt.com/docs/app-server) supplies picker models, input modalities, effort options and installed skill paths. API metadata cannot establish which MCP servers, web search, computer use, subagents or other tools a specific session permits. Workflows check the host before use.
- The optional API smoke test counts [structured inputs](https://developers.openai.com/api/reference/resources/responses/subresources/input_tokens/methods/count/) and estimates standard text cost from [Responses usage](https://developers.openai.com/api/reference/resources/responses/methods/create/). Estimates exclude service surcharges, cache writes and tools. Unknown models return a null estimate.

## Documented host interfaces

- [Portable plugin layout and marketplaces](https://developers.openai.com/plugins/build/plugins) and [skill invocation policy](https://learn.chatgpt.com/docs/skills) determine the manifest, repository settings, namespacing and explicit invocation.
- [Orca CLI](https://github.com/stablyai/orca/blob/main/docs/site/content/docs/cli/reference.mdx) and the version-matched `orca skills get orca-cli` guide supply the current-worktree query. Orca detection requires its exported CLI command. Without it the launcher relies on Git and reports a generic workspace.

## Compatibility observed on macOS

On 2026-12-14, Node 24.21.0, Codex CLI 0.177.4 and Orca 1.4.309 were
exercised with adapter contract 1.0.0. Codex installed the local marketplace in
a temporary home, discovered 60 skills and rendered project instructions.
Orca reported the same root as Git. Both profile IDs were visible and routing
was exercised in plan mode. The interactive launch and direct API responses
were tested with fixtures.

On 2026-12-14, `MYNT_LIVE=codex npm run live` used [Codex CLI's saved ChatGPT
login](https://learn.chatgpt.com/docs/non-interactive-mode#authenticate-in-automation).
Each profile returned the expected answer to two fixed questions supplied
with skill text. This local smoke test exercised authentication, response
parsing and exact matching. It did not measure coding performance, compare
models or establish that a workflow improves results.
