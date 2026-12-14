import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import pkg from "../package.json" with { type: "json" };
import lock from "../package-lock.json" with { type: "json" };
import catalog from "../src/catalog.json" with { type: "json" };
import market from "../.agents/plugins/marketplace.json" with { type: "json" };

const root = "plugins/mynt-stack";
const skills = join(root, "skills");
const read = (path: string) => readFileSync(path, "utf8");
test("portable manifest, project enablement, lineage and attribution", () => {
  const manifest = JSON.parse(read(join(root, "plugin.json")));
  assert.equal(
    manifest.$schema,
    "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  );
  assert.equal(manifest.name, pkg.name);
  assert.equal(manifest.version, pkg.version);
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[""].version, pkg.version);
  assert.equal(manifest.repository, pkg.repository);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.license, "MIT");
  assert.equal(pkg.license, manifest.license);
  assert.match(
    read("LICENSE"),
    /^MIT License[\s\S]*Permission is hereby granted/,
  );
  assert.equal(market.plugins[0].name, manifest.name);
  assert.deepEqual(market.plugins[0].source, {
    source: "local",
    path: "./" + root,
  });
  assert.equal(
    read(".codex/config.toml").trim(),
    `[plugins."${manifest.name}@${market.name}"]\nenabled = true`,
  );
  assert.match(
    read(join(root, "LICENSE")),
    /Copyright \(c\) 2026 Lauren Tan[\s\S]*Permission is hereby granted/,
  );
  const url = read("UPSTREAM.md").match(
    /https:\/\/github.com\/cursor\/plugins\/tree\/[a-f0-9]{40}\/pstack/,
  )![0];
  const notice = read(join(root, "NOTICE"));
  assert.ok(notice.startsWith(`${pkg.name} ${pkg.version} adapts `));
  assert.match(notice, /Lauren Tan's pstack/);
  assert.match(notice, /Copyright \(c\) 2026 mynt-stack contributors/);
  assert.ok(notice.includes(url));
});

test("explicit workflows carry scope, portable names and actual playbooks", () => {
  const names = readdirSync(skills);
  for (const name of names) {
    const body = read(join(skills, name, "SKILL.md"));
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(body.startsWith(`---\nname: ${name}\ndescription: `), name);
    assert.match(
      body,
      /Get authorization for destructive actions, external writes and messages\./,
    );
    assert.equal(
      read(join(skills, name, "agents/openai.yaml")).trim(),
      "policy:\n  allow_implicit_invocation: false",
    );
    for (const [, link] of body.matchAll(/\]\((\.\.?\/[^)#]+)(?:#[^)]*)?\)/g))
      assert.ok(existsSync(join(skills, name, link)), name + " " + link);
  }
  const mode = read(join(skills, "poteto-mode/SKILL.md"));
  assert.match(mode, /Inherit the active model/);
  assert.match(
    mode,
    /benchmark-checklist\*\* for a concrete performance question/,
  );
  assert.doesNotMatch(mode, /external actions .*proceed without asking/);
  const playbooks = mode.trim().split("\n").at(-1)!.slice(0, -1).split(", ");
  for (const title of playbooks) {
    const file = title.toLowerCase().replaceAll(" ", "-") + ".md";
    assert.ok(existsSync(join(skills, "poteto-mode/playbooks", file)), file);
  }
  assert.match(
    read(join(skills, "poteto-mode/playbooks/bug-fix.md")),
    /Reproduce it yourself[\s\S]+Verify on the same surface/,
  );
  assert.match(
    read(join(skills, "poteto-mode/playbooks/worktree-cleanup.md")),
    /explicit approval/,
  );
});

test("each model profile has a source, rationale and valid rates", () => {
  const provenance = read("PROVENANCE.md");
  assert.ok(provenance.includes(catalog.asOf));
  for (const [profile, { model, effort }] of Object.entries(catalog.profiles)) {
    assert.ok(provenance.includes(`| ${profile} | ${model} | ${effort} | `));
    assert.ok(Object.hasOwn(catalog.api.models, model));
  }
  for (const [id, spec] of Object.entries(catalog.api.models)) {
    assert.ok(
      provenance.includes(
        "https://developers.openai.com/api/docs/models/" + id,
      ),
    );
    assert.ok(spec.tiers.includes("standard"));
    for (const price of Object.values(spec.usdPerMillion))
      assert.ok(Number.isFinite(price) && price >= 0);
  }
  assert.equal(
    catalog.api.maxInput + catalog.api.maxOutput,
    catalog.api.context,
  );
});
