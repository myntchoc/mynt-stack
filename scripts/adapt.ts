const scope =
  "Follow the user's scope and host permissions throughout. Get authorization for destructive actions, external writes and messages. Respect the active worktree and approval policy. Delegate only when permitted and available. Otherwise work locally and report missing independent checks.";

const setup = `---
name: mynt-setup
description: Check Mynt discovery and help the user select a Codex model and reasoning level.
---

# Set up Mynt

Confirm the plugin appears in Codex. Ask what work the user expects and whether they have a model preference. Respect explicit pins. Check the active picker with /model or run node src/cli.ts doctor from the mynt-stack checkout. Recommend a visible model and supported effort. The launcher uses the routine or complex profile for new sessions. Interactive users choose in the picker. Report any unavailable choice. Never change global rules or accounts.

Try $mynt on one scoped task with a concrete acceptance check. Look for a project verification skill. If missing, offer $create-verification-skill and, for protocol invariants, $create-formal-verification-skill.`;

const cleanup = `### Worktree cleanup

Audit disk usage and git worktree list --porcelain. Check branch, merge status, tracked, untracked and ignored files, active sessions and locks. Unknown usage means hold. Report candidates and obtain explicit approval for the exact paths. Use the owning workspace manager for managed worktrees. Never force removal, delete simulator data, or prune unrelated state. Recheck the list and disk usage and report what changed.`;

const delegates = `## Subagents

The parent owns the playbook and checks every result. For delegated work give a bounded brief with the goal, file scope, checks, and paths to worker.md and mynt-agent.md in this directory. Read these as role instructions. Inherit the active model and effort unless a permitted, available alternative better fits the task. Disclose substitutions and any missing model diversity.

`;

const history =
  "Use only explicitly supplied transcripts or authorized history for this workspace. If unavailable, mark the evidence gap and continue with the visible conversation and repository.";

export function adapt(path: string, source: string, skills: string[]) {
  let body = source
    .replaceAll("poteto-mode", "mynt")
    .replaceAll("poteto-help", "mynt-help")
    .replaceAll("setup-pstack", "mynt-setup")
    .replaceAll("poteto-agent", "mynt-agent")
    .replace(/\b(?:poteto|pstack)\b/gi, "Mynt");
  if (path === "mynt-setup/SKILL.md") body = setup;
  if (path === "mynt-help/SKILL.md") {
    body =
      `---
name: mynt-help
description: Choose a Mynt skill or playbook and explain how to use it in Codex.
---

# Workflow guide

Identify the user's goal and choose the narrowest matching workflow. Read the sibling SKILL.md before describing it. For setup use $mynt-setup. For a multi-step task use $mynt with a goal and an acceptance check. Select skills from the Codex picker. Explain unavailable tools and give a concrete invocation.

` + skills.map((name) => `- [$${name}](../${name}/SKILL.md)`).join("\n");
  }
  if (path === "mynt/playbooks/worktree-cleanup.md") body = cleanup;
  if (path === "mynt/SKILL.md") {
    body = body
      .replace(
        /^description: .+$/m,
        "description: Use Mynt to plan, implement and verify an engineering task with the matching playbook.",
      )
      .replace("# Mynt mode", "# Mynt")
      .replace(
        /## Autonomy[\s\S]*?(?=\*\*No is an acceptable answer)/,
        "## Autonomy\n\nContinue reversible work within scope through verification.\n\n",
      )
      .replace(/## Subagents[\s\S]*?(?=\*\*Fresh subagents)/, delegates)
      .replace(
        "- A number you measured → **benchmark-checklist**.",
        "- Use focused regression checks and smoke tests for routine changes. Reserve **benchmark-checklist** for a concrete performance question. Label local observations and their limits.",
      )
      .replace(
        /^- Before commit .+$/m,
        "- Before committing, inspect the diff for unnecessary edits. Before review use **no-comments**.",
      )
      .replace(
        /^- Shipping UI .+$/m,
        "- Shipping UI / IDE / CLI → verify the real surface using the project's driver.",
      )
      .replace(", not Cursor's built-in babysit skill", "");
  }
  if (path === "mynt/mynt-agent.md") {
    body = body
      .replace(/^---[\s\S]*?\n---\n+/, "")
      .replace(
        /^You are operating .+$/m,
        "Read the adjacent SKILL.md and worker.md. The parent owns the playbook. Complete only the assigned scope and return verification evidence.",
      );
  }
  if (path === "arena/SKILL.md") {
    body = body
      .replace(
        /^3\. Pick the runners .+$/m,
        "3. Choose at least two independent candidates. Prefer distinct available models when permitted. Disclose any repeated model or missing seat.",
      )
      .replace(
        /^After all Phase B .+$/m,
        "After Phase B ask an independent read-only reviewer to score each candidate by path against each criterion and recommend a base. Prefer another vendor if available. Report if the independent check was unavailable.",
      )
      .replace(
        "in one message with `run_in_background: true`",
        "in parallel if supported",
      )
      .replace(
        /\(a git worktree where possible, otherwise .*?\),/,
        "inside the approved workspace,",
      );
  }
  if (path === "swarm/SKILL.md") {
    body = body
      .replace(
        /^3\. Pick the worker .+$/m,
        "3. Inherit the active model by default. Name the available models for a model race and report any substitution.",
      )
      .replace(
        /Spawn all N workers[\s\S]*?`cloud_base_branch`\./,
        "Use available subagents within the concurrency limit. Confirm each worker has the required checkout and tools.",
      );
  }
  if (path === "interrogate/SKILL.md")
    body = body.replace(
      /Read the `interrogate reviewers`.*?`generalPurpose`\./,
      "Give each reviewer the same scoped diff and baseline.",
    );
  if (path === "make-bot-ui/SKILL.md")
    body = body.replace(
      /## Create the webhook routine[\s\S]+/,
      `## Verify the integration

Codex has no built-in Grok routine provisioning or secret-request card. Use an authorized webhook provider only when its documented contract, endpoint and server-side secret store are available. Otherwise report the gap and stop before connecting. Never request credentials in chat.

Serve the UI on loopback by default. Authenticate actions and validate input on the server. Keep credentials out of client code, logs and Git. Only expose the UI to approved peers on request. Verify with an authorized harmless event, check that failures are visible, and report the observed result.`,
    );
  body = body
    .replace(
      /using your configured [\w-]+ model/g,
      "using the active session model",
    )
    .replace(
      "Commit liberally.",
      "Commit within the operator's requested scope.",
    )
    .replace(
      "Put out-of-band fixes in their own PR.",
      "Report out-of-scope findings separately.",
    )
    .replace(
      "Never call a tool that shows a person a question. Make any choice you can undo, then say what you chose and why. Stop only for a deploy, deleted data, a force-push to a shared branch, or a message to someone outside the run.",
      "Stay within the assigned scope and worktree. Return approval requests to the parent before destructive actions, external writes or messages.",
    )
    .replace(
      "Open every PR ready for review, never as a draft.",
      "Open a PR only when authorized, following the requested review status.",
    )
    .replaceAll(
      "a Cursor cloud agent",
      "an authorized worker with its own checkout",
    )
    .replace(
      /^Transcripts live at .+$|^Locate the active workspace's transcripts .+$/gm,
      history,
    )
    .replace(
      /A local transcript under .*?unrelated projects\)/,
      "An authorized transcript from this workspace",
    )
    .replace(
      /Read (?:this run's|each candidate's local) transcript under .*?private chats(?: from unrelated projects)?\./g,
      history,
    )
    .replace(/ \(default `claude-[^`]+`\)/g, "")
    .replace(/runs on `claude-[^`]+`/g, "inherits the active session model")
    .replace(
      /`control-ui` or `control-cli` from `cursor-team-kit`/g,
      "a project-specific UI or CLI driver",
    )
    .replace(
      "the `deslop` skill from the `cursor-team-kit` plugin (`/deslop`)",
      "inspect the diff for unnecessary changes",
    )
    .replace(
      "Run `/deslop` from `cursor-team-kit` over the diff",
      "Review the diff for unnecessary changes",
    )
    .replace(
      /Cursor's `\/loop` command( \(a built-in, not a pstack skill\))?/g,
      "bounded polling within the session",
    )
    .replaceAll("`/loop 1h`", "an authorized hourly check")
    .replaceAll("`/loop`", "a bounded retry loop")
    .replaceAll(
      "Cursor's built-in `create-skill`",
      "the available skill authoring workflow",
    )
    .replaceAll(
      "**create-skill** skill (Cursor's built-in for authoring SKILL.md files)",
      "available skill authoring workflow",
    )
    .replaceAll(".cursor/skills/", ".agents/skills/")
    .replaceAll("create-skill", "skill-creator")
    .replaceAll(".cursor/rules/**", ".codex/config.toml")
    .replaceAll("`AskQuestion`", "the host's question interface")
    .replaceAll(
      "readonly strips MCP access",
      "some tools may need separate authorization",
    )
    .replace(
      '`Task` with `subagent_type: "comment-sicko"`',
      "a reviewer using the adjacent comment-sicko.md brief",
    )
    .replace(
      "Task subagent with `subagent_type: generalPurpose` and `readonly: true`",
      "read-only subagent",
    )
    .replaceAll(
      "a Task subagent or a Project worker",
      "a subagent or another worker",
    )
    .replaceAll("todolist tool", "plan or a local checklist")
    .replace(/(^|[\s`"'])\/(\w[\w-]*)\b/g, (match, lead, name) =>
      skills.includes(name) ? lead + "$" + name : match,
    )
    .replace(/\$([a-z][a-z-]+)\b/g, (match, name) =>
      ["mynt", "mynt-help", "mynt-setup"].includes(name)
        ? match
        : skills.includes(name)
          ? "$mynt-stack:" + name
          : match,
    );
  if (path.endsWith("/SKILL.md")) {
    body = body
      .replace(/^(disable-model-invocation|icon|color|paths): .*\n/gm, "")
      .replace("\n---\n", "\n---\n\n" + scope + "\n");
  }
  return body.trimEnd() + "\n";
}
