import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { adapt } from "./adapt.ts";
import pkg from "../package.json" with { type: "json" };

const upstream = "https://github.com/cursor/plugins";
const target = "plugins/mynt-stack";
const copyright = readFileSync("LICENSE", "utf8").match(
  /^Copyright \(c\) .+$/m,
)?.[0];
assert(copyright, "Missing mynt-stack copyright notice");
const cache = resolve(".cache/cursor.git");
const arg = process.argv[2];
const check = arg === "--check";
const previous = existsSync("UPSTREAM.md")
  ? readFileSync("UPSTREAM.md", "utf8").match(
      /\/tree\/([a-f0-9]{40})\/pstack/,
    )?.[1]
  : undefined;
const revision = check || !arg ? previous : arg;
assert(
  revision && /^[a-f0-9]{40}$/.test(revision),
  "Expected a full upstream commit SHA",
);
assert(process.argv.length <= 3, "Pass only one revision or --check");

function git(...args: string[]) {
  return execFileSync("git", ["--git-dir", cache, ...args], {
    encoding: "utf8",
  }).trim();
}
if (!existsSync(cache))
  execFileSync("git", ["init", "--quiet", "--bare", cache]);
if (!git("tag", "--list", "pstack/" + revision)) {
  git("fetch", "--no-tags", "--depth=1", upstream + ".git", revision);
  assert.equal(git("rev-parse", "FETCH_HEAD"), revision);
  git("tag", "pstack/" + revision, revision);
}
if (previous && previous !== revision) {
  console.log(
    `Upstream changes: ${upstream}/compare/${previous}...${revision}`,
  );
  if (git("tag", "--list", "pstack/" + previous))
    console.log(git("diff", "--stat", previous, revision, "--", "pstack/"));
}
const temp = mkdtempSync(".cache/build-");
const out = join(temp, "pstack");
function build(sha: string) {
  const tree = git("ls-tree", "-r", sha, "pstack");
  assert(
    tree.split("\n").every((line) => /^100(644|755) blob /.test(line)),
    "Review new upstream file types",
  );
  const archive = execFileSync(
    "git",
    [
      "--git-dir",
      cache,
      "archive",
      sha,
      "pstack/skills",
      "pstack/agents",
      "pstack/LICENSE",
      "pstack/plugin.json",
    ],
    { maxBuffer: 32 * 1024 * 1024 },
  );
  execFileSync("tar", ["-xf", "-", "-C", temp], { input: archive });
  const manifest = join(out, "plugin.json");
  const original = JSON.parse(readFileSync(manifest, "utf8"));
  assert.equal(original.name, "pstack");
  assert.equal(original.license, "MIT");
  assert(
    !tree.match(/\tpstack\/NOTICE\b/),
    "Review new attribution requirements",
  );
  const root = join(out, "skills");
  renameSync(
    join(out, "agents/poteto-agent.md"),
    join(root, "poteto-mode/mynt-agent.md"),
  );
  renameSync(
    join(out, "agents/comment-sicko.md"),
    join(root, "no-comments/comment-sicko.md"),
  );
  assert.deepEqual(
    readdirSync(join(out, "agents")),
    [],
    "Review new upstream agent roles",
  );
  rmSync(join(out, "agents"), { recursive: true });
  rmSync(join(root, "poteto-mode/scripts/worktree-audit.sh"));
  for (const [source, name] of Object.entries({
    "poteto-mode": "mynt",
    "poteto-help": "mynt-help",
    "setup-pstack": "mynt-setup",
  })) {
    assert(
      !existsSync(join(root, name)),
      "Review upstream skill name collision",
    );
    renameSync(join(root, source), join(root, name));
  }
  const names = readdirSync(root).sort();
  for (const file of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".md")) continue;
    const path = join(root, file);
    const body = adapt(file, readFileSync(path, "utf8"), names);
    assert(
      !/\.cursor\/(projects|skills|rules)|claude-(opus|fable)|gemini-\d|gpt-\d|subagent_type|run_in_background|dangerously-bypass/i.test(
        body,
      ),
      file,
    );
    writeFileSync(path, body);
  }
  for (const name of names) {
    const agentDir = join(root, name, "agents");
    mkdirSync(agentDir, { recursive: true });
    writeFileSync(
      join(agentDir, "openai.yaml"),
      "policy:\n  allow_implicit_invocation: false\n",
      { flag: "wx" },
    );
  }
  writeFileSync(
    manifest,
    JSON.stringify(
      {
        $schema: original.$schema,
        name: pkg.name,
        version: pkg.version,
        description: pkg.description,
        license: original.license,
        repository: pkg.repository,
      },
      null,
      2,
    ) + "\n",
  );
  writeFileSync(
    join(out, "NOTICE"),
    `mynt-stack ${pkg.version} adapts Lauren Tan's pstack ${original.version} under MIT.\n${upstream}/tree/${sha}/pstack\nLocal changes cover Codex skill policies, agent briefs, setup, routing and authorization.\n${copyright} for local changes, under the MIT terms in LICENSE.\n`,
  );
  writeFileSync(
    join(temp, "UPSTREAM.md"),
    `# Upstream

Generated from [Lauren Tan’s pstack ${original.version}](${upstream}/tree/${sha}/pstack) under MIT.

The plugin imports ${names.length} workflows with supporting files. The two agent roles ship as instructions beside their consumers. The cleanup playbook replaces the Cursor-specific audit helper. Cursor automation templates, branding and host guides stay upstream. See [the adaptation rules](scripts/adapt.ts) and [sync procedure](CONTRIBUTING.md).
`,
  );
  console.log(
    `${names.length} skills from pstack ${original.version} at ${sha}`,
  );
}

try {
  build(revision);
  const dirty = execFileSync(
    "git",
    ["status", "--porcelain", "--ignored", "--", target, "UPSTREAM.md"],
    { encoding: "utf8" },
  );
  if (check || dirty) {
    if (!check)
      console.log(
        "Local generated changes detected, checking for an identical build before skipping replacement.",
      );
    execFileSync("git", ["diff", "--no-index", "--exit-code", target, out], {
      stdio: "inherit",
    });
    assert.equal(
      readFileSync("UPSTREAM.md", "utf8"),
      readFileSync(join(temp, "UPSTREAM.md"), "utf8"),
    );
  } else {
    mkdirSync("plugins", { recursive: true });
    const backup = join(temp, "previous");
    if (existsSync(target)) renameSync(target, backup);
    try {
      renameSync(out, target);
      renameSync(join(temp, "UPSTREAM.md"), "UPSTREAM.md");
    } catch (error) {
      if (existsSync(target)) renameSync(target, out);
      if (existsSync(backup)) renameSync(backup, target);
      throw error;
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
