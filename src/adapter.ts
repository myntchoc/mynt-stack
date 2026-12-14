import { execFileSync, spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { isAbsolute } from "node:path";
import {
  capabilities,
  resolveModel,
  type Model,
  type Selection,
} from "./models.ts";
import { normalize, RuntimeError } from "./errors.ts";
import { discover } from "./server.ts";

export const contractVersion = "1.0.0";
export type Workspace = { root: string; orca: boolean };
export interface Adapter {
  detect(): Workspace;
  capabilities: typeof capabilities;
  resolveModel: typeof resolveModel;
  renderInstructions(workspace: Workspace, task: string): string;
  invoke(
    workspace: Workspace,
    selection: Selection,
    task: string,
    write: boolean,
  ): Promise<void>;
  handoff(workspace: Workspace, summary: string): string;
  healthCheck(
    workspace: Workspace,
  ): Promise<{ version: string; models: Model[] }>;
}

export function detect(cwd = process.cwd(), env = process.env): Workspace {
  const options = { cwd, env, encoding: "utf8" as const, timeout: 10000 };
  try {
    const root = realpathSync(
      execFileSync("git", ["rev-parse", "--show-toplevel"], options).trimEnd(),
    );
    const cli = env.ORCA_CLI_COMMAND;
    if (!cli) return { root, orca: false };
    const result = JSON.parse(
      execFileSync(cli, ["worktree", "current", "--json"], options),
    );
    const path = result?.result?.worktree?.path;
    if (
      !result.ok ||
      typeof path !== "string" ||
      !isAbsolute(path) ||
      realpathSync(path) !== root
    )
      throw new RuntimeError(
        "CONFIG_INVALID",
        "Orca workspace and Git root disagree",
      );
    return { root, orca: true };
  } catch (error) {
    throw normalize(error);
  }
}

export function renderInstructions(workspace: Workspace, task: string) {
  if (!task.trim()) throw new RuntimeError("CONFIG_INVALID", "Missing task");
  return [
    "$mynt-stack:poteto-mode",
    workspace.orca
      ? "Stay in this Orca worktree and preserve the active account."
      : "Stay in this Git worktree.",
    "Inspect first. Respect permissions, verify the result and report evidence or blockers.",
    "",
    task,
  ].join("\n");
}
export function handoff({ root, orca }: Workspace, summary: string) {
  if (!summary.trim() || Buffer.byteLength(summary) > 4096)
    throw new RuntimeError(
      "CONFIG_INVALID",
      "Supply a handoff summary of 1 to 4096 bytes",
    );
  return JSON.stringify({ contractVersion, root, orca, summary });
}

export function launchArgs(
  selection: Selection,
  write: boolean,
  prompt: string,
) {
  const args = [
    "--ask-for-approval",
    "on-request",
    "--sandbox",
    write ? "workspace-write" : "read-only",
    "--model",
    selection.model,
  ];
  if (selection.effort)
    args.push(
      "-c",
      "model_reasoning_effort=" + JSON.stringify(selection.effort),
    );
  return [...args, "--", prompt];
}

export const codex: Adapter = {
  detect,
  capabilities,
  resolveModel,
  renderInstructions,
  handoff,
  async healthCheck({ root }) {
    try {
      const version = execFileSync("codex", ["--version"], {
        encoding: "utf8",
        cwd: root,
        timeout: 10000,
      }).trim();
      const models = capabilities(await discover("model/list", root));
      if (!models.length)
        throw new RuntimeError(
          "UNAVAILABLE_MODEL",
          "No picker models available",
        );
      return { version, models };
    } catch (error) {
      throw normalize(error);
    }
  },
  async invoke(workspace, selection, task, write) {
    try {
      const { root } = workspace;
      const skills = await discover("skills/list", root);
      const skill = skills.skills.find(
        (s: { enabled: boolean; name: string }) =>
          s.enabled && s.name === "mynt-stack:poteto-mode",
      );
      if (!skill || typeof skill.path !== "string" || !isAbsolute(skill.path))
        throw new RuntimeError(
          "UNSUPPORTED_CAPABILITY",
          "Install or enable mynt-stack in this Codex home first",
        );
      const prompt =
        "Read and follow " +
        JSON.stringify(skill.path) +
        " for this task.\n" +
        renderInstructions(workspace, task);
      const run = spawnSync("codex", launchArgs(selection, write, prompt), {
        cwd: root,
        stdio: "inherit",
      });
      if (run.error) throw run.error;
      if (run.status !== 0)
        throw new RuntimeError(
          "TOOL_FAILED",
          `Codex exited with ${run.signal ?? run.status}`,
          run,
        );
    } catch (error) {
      throw normalize(error);
    }
  },
};
