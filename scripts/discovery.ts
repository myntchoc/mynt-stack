import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { discover } from "../src/server.ts";
import pkg from "../package.json" with { type: "json" };

const cwd = mkdtempSync(join(tmpdir(), "mynt-discovery-"));
const env = { ...process.env, CODEX_HOME: cwd };
function codex(...args: string[]) {
  return execFileSync("codex", args, {
    env,
    cwd,
    encoding: "utf8",
    timeout: 45000,
  });
}
try {
  console.log(codex("--version").trim());
  codex("plugin", "marketplace", "add", process.cwd());
  const install = JSON.parse(
    codex("plugin", "add", "mynt-stack@mynt", "--json"),
  );
  assert.equal(install.name, "mynt-stack");
  assert.equal(install.version, pkg.version);
  for (const file of ["LICENSE", "NOTICE", "plugin.json"]) {
    assert.deepEqual(
      readFileSync(join(install.installedPath, file)),
      readFileSync(join("plugins/mynt-stack", file)),
    );
  }
  const result = await discover("skills/list", cwd, env);
  const names = result.skills
    .filter(
      (s: { path: string; enabled: boolean }) =>
        s.enabled && s.path.includes("/mynt-stack/"),
    )
    .map((s: { name: string }) => s.name)
    .sort();
  assert.deepEqual(result.errors, []);
  assert.deepEqual(
    names,
    readdirSync("plugins/mynt-stack/skills")
      .sort()
      .map((name) => "mynt-stack:" + name),
  );
  console.log("Installed and discovered", names.length, "namespaced skills");
  const input = execFileSync(
    "codex",
    ["debug", "prompt-input", "$mynt-stack:poteto-mode Inspect a fixture"],
    { env, encoding: "utf8", timeout: 30000, maxBuffer: 4 * 1024 * 1024 },
  );
  const prompt = JSON.stringify(JSON.parse(input));
  assert.ok(
    prompt.includes(
      JSON.stringify(readFileSync("AGENTS.md", "utf8").trim()).slice(1, -1),
    ),
  );
  const mode = result.skills.find(
    (s: { name: string }) => s.name === "mynt-stack:poteto-mode",
  );
  assert.equal(
    readFileSync(mode.path, "utf8"),
    readFileSync("plugins/mynt-stack/skills/poteto-mode/SKILL.md", "utf8"),
  );
  console.log("Verified project instructions and installed workflow content");
  codex("plugin", "remove", "mynt-stack@mynt");
  codex("plugin", "marketplace", "remove", "mynt");
  const removed = await discover("skills/list", cwd, env);
  assert.deepEqual(removed.errors, []);
  assert.ok(
    !removed.skills.some(
      (skill: { name: string; enabled: boolean }) =>
        skill.enabled && skill.name.startsWith("mynt-stack:"),
    ),
  );
  console.log("Verified uninstall in the temporary Codex home");
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
