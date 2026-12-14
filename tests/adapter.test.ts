import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import {
  codex,
  detect,
  handoff,
  launchArgs,
  renderInstructions,
} from "../src/adapter.ts";
import { normalize } from "../src/errors.ts";
import { discover } from "../src/server.ts";
import { capabilities, estimate, resolveModel } from "../src/models.ts";
import catalog from "../src/catalog.json" with { type: "json" };

const { routine, complex } = catalog.profiles;
const models = capabilities(
  [routine.model, complex.model, "future"].map((model, index) => ({
    model,
    inputModalities: index === 0 ? ["text"] : ["text", "image"],
    isDefault: index === 2,
    supportedReasoningEfforts: (index === 0 ? ["medium"] : ["low", "high"]).map(
      (reasoningEffort) => ({ reasoningEffort }),
    ),
    defaultReasoningEffort: index === 0 ? "medium" : "low",
  })),
);

test("live capabilities filter before profile preferences and user pins", () => {
  assert.equal(
    resolveModel(models, { profile: "routine" }).model,
    routine.model,
  );
  assert.equal(resolveModel(models, { profile: "complex" }).effort, "high");
  assert.equal(
    resolveModel(models, { profile: "routine", pin: "future" }).model,
    "future",
  );
  assert.equal(
    resolveModel(models, {
      profile: "complex",
      pin: routine.model,
      effort: "high",
    }).model,
    complex.model,
  );
  assert.equal(
    resolveModel(models, { profile: "routine", modality: "image" }).model,
    "future",
  );
  assert.match(
    resolveModel(models, { profile: "routine", pin: "missing" }).substitution!,
    /missing/,
  );
  assert.throws(
    () => resolveModel(models, { profile: "complex", modality: "video" }),
    { code: "UNSUPPORTED_CAPABILITY" },
  );
  assert.throws(() => resolveModel([], { profile: "routine" }), {
    code: "UNAVAILABLE_MODEL",
  });
  assert.throws(() => capabilities([{ model: "--bad" }]), {
    code: "CONFIG_INVALID",
  });
  assert.deepEqual(capabilities([{ hidden: true }]), []);
});
test("standard estimate excludes cached input and applies the long rate to the whole request", () => {
  assert.equal(
    estimate(routine.model, { input: 272000, cached: 2000, output: 100 }),
    0.5412,
  );
  assert.equal(
    estimate(complex.model, { input: 273000, cached: 3000, output: 2000 }),
    4.4424,
  );
  assert.equal(estimate("future", { input: 20, cached: 5, output: 2 }), null);
  assert.throws(() =>
    estimate(routine.model, { input: 8, cached: 9, output: 0 }),
  );
});
test("prompt and approval defaults keep task text out of CLI flags", () => {
  const task = "--dangerously-bypass-approvals-and-sandbox";
  const context = { root: process.cwd(), orca: true };
  const prompt = renderInstructions(context, task);
  assert.match(prompt, /^\$mynt-stack:poteto-mode\nStay in this Orca worktree/);
  assert.ok(prompt.endsWith(task));
  const args = launchArgs(routine, false, prompt);
  assert.deepEqual(args.slice(0, 4), [
    "--ask-for-approval",
    "on-request",
    "--sandbox",
    "read-only",
  ]);
  assert.deepEqual(args.slice(-2), ["--", prompt]);
  assert.ok(!args.includes(task));
  assert.equal(launchArgs(routine, true, prompt)[3], "workspace-write");
  assert.throws(() => handoff(context, "🌎".repeat(1025)), {
    code: "CONFIG_INVALID",
  });
  assert.equal(JSON.parse(handoff(context, "done")).summary, "done");
});
test("workspace detection rejects a different Orca root and preserves account environment", (t) => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "mynt test ")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q", dir]);
  const cli = join(dir, "orca");
  writeFileSync(
    cli,
    '#!/bin/sh\n[ "$*" = "worktree current --json" ] || exit 2\necho "$REPLY_JSON"\n',
    { mode: 0o755 },
  );
  const env = {
    ...process.env,
    ORCA_CLI_COMMAND: cli,
    CODEX_HOME: dir,
    REPLY_JSON: "",
  };
  assert.deepEqual(detect(dir, { ...env, ORCA_CLI_COMMAND: "" }), {
    root: dir,
    orca: false,
  });
  for (const path of [dir, tmpdir()]) {
    env.REPLY_JSON = JSON.stringify({
      ok: true,
      result: { worktree: { path } },
    });
    if (path === dir)
      assert.deepEqual(detect(dir, env), { root: dir, orca: true });
    else assert.throws(() => detect(dir, env), { code: "CONFIG_INVALID" });
  }
  assert.equal(env.CODEX_HOME, dir);
});

test("normal entry point negotiates the app server, checks the plugin and invokes from the Git root", (t) => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "mynt-run-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q", dir]);
  const fixture = `#!/usr/bin/env node
 const fs=require("node:fs")
 const args=process.argv.slice(2)
 if(args[0]==="--version")console.log("test")
 else if(args[0]==="app-server"){
   const lines=require("node:readline").createInterface({input:process.stdin})
   lines.on("line",line=>{
     const {id,method,params}=JSON.parse(line)
     if(!id)return
     let result={}
     if(method==="model/list")result=params.cursor?{data:[{model:"future",inputModalities:["text"],defaultReasoningEffort:"medium",supportedReasoningEfforts:[{reasoningEffort:"medium"}]}]}:{data:[],nextCursor:"page2"}
     if(method==="skills/list")result={data:[{skills:[{name:"mynt-stack:poteto-mode",enabled:true,path:"/plugin/skills/poteto-mode/SKILL.md"}]}]}
     console.log(JSON.stringify({id,result}))
   })
 } else fs.writeFileSync("call.json",JSON.stringify({args,cwd:process.cwd(),home:process.env.CODEX_HOME}))
 `;
  writeFileSync(join(dir, "codex"), fixture, { mode: 0o755 });
  mkdirSync(join(dir, "nested"));
  execFileSync(
    process.execPath,
    [resolve("src/cli.ts"), "run", "--model", "future", "verify"],
    {
      cwd: join(dir, "nested"),
      env: {
        ...process.env,
        PATH: dir + ":" + process.env.PATH,
        ORCA_CLI_COMMAND: "",
        CODEX_HOME: dir,
      },
      timeout: 10000,
    },
  );
  const call = JSON.parse(readFileSync(join(dir, "call.json"), "utf8"));
  assert.equal(call.cwd, dir);
  assert.equal(call.home, dir);
  const prompt =
    'Read and follow "/plugin/skills/poteto-mode/SKILL.md" for this task.\n' +
    codex.renderInstructions({ root: dir, orca: false }, "verify");
  assert.deepEqual(
    call.args,
    launchArgs({ model: "future", effort: "medium" }, false, prompt),
  );
});

test("model discovery rejects malformed pages and stops before repeating a cursor", async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "mynt-pages-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(
    join(cwd, "codex"),
    `#!/usr/bin/env node
const pages = JSON.parse(process.env.PAGES)
require("node:readline").createInterface({input:process.stdin}).on("line", line => {
  const {id,method}=JSON.parse(line)
  if (!id) return
  const result=method==="initialize" ? {} : pages.shift() ?? {data:["unexpected request"]}
  console.log(JSON.stringify({id,result}))
})`,
    { mode: 0o755 },
  );
  const list = (pages: object[]) =>
    discover("model/list", cwd, {
      ...process.env,
      PATH: cwd + ":" + process.env.PATH,
      PAGES: JSON.stringify(pages),
    });
  const page = (nextCursor: unknown) => ({ data: [], nextCursor });
  for (const pages of [
    [page("one"), page("two"), page("one")],
    [page(" ")],
    [page(false)],
    [{ data: {} }],
  ]) {
    await assert.rejects(list(pages), { code: "CONFIG_INVALID" });
  }
  assert.deepEqual(await list([page("x"), { data: [1] }]), [1]);
});

test("diagnostics retain native errors", () => {
  const messages = {
    UNAVAILABLE_MODEL: "model x unavailable",
    UNSUPPORTED_CAPABILITY: "unsupported effort",
    AUTH_REQUIRED: "401",
    RATE_LIMITED: "429",
    APPROVAL_REQUIRED: "approval required",
    SANDBOX_DENIED: "sandbox denied",
    CONTEXT_EXCEEDED: "context length exceeded",
    SESSION_LOST: "session lost",
    TOOL_FAILED: "command failed",
    CONFIG_INVALID: "invalid config",
    UNKNOWN_RUNTIME_FAILURE: "other",
  };
  for (const [code, message] of Object.entries(messages)) {
    const cause = new Error(message);
    const error = normalize(cause);
    assert.equal(error.code, code);
    assert.equal(error.cause, cause);
    assert.equal(normalize(error), error);
  }
});
