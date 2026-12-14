# Migrating from pstack

1. Preserve existing project and personal skills. Install from the [local marketplace](README.md#install) into the account home used by Codex or Orca.
2. Select `mynt-stack:poteto-mode` in the picker. Use `mynt-stack:setup-pstack` for model selection and `mynt-stack:poteto-help` to browse workflows. Existing Cursor model-rule files belong to Cursor. Use the Codex picker or the launcher's profile and pin flags here.
3. Keep project verification skills in `.agents/skills/`. Review host-specific scripts and paths before copying a personal skill. The plugin supplies role instructions for supported delegation, with local execution when delegation is unavailable.
4. Supply approved transcripts for history-dependent tasks. Cloud worker pools, Grok provisioning, cross-vendor judges and persistent wakeups require separate host support. Report missing checks. Worktree cleanup requires review of the exact paths.
5. Check `node src/cli.ts doctor`, preview a plan, then try a scoped read-only task. To roll back, remove `mynt-stack@mynt` with `codex plugin remove` and disable the matching project entry if enabled.
