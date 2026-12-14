import {
  lstatSync,
  mkdirSync,
  readlinkSync,
  symlinkSync,
  unlinkSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const action = process.argv[2];
if (process.argv.length !== 3 || !["install", "remove"].includes(action))
  throw new Error("Usage: node scripts/shortcuts.ts install|remove");

const home = process.env.CODEX_HOME || join(homedir(), ".codex");
const dir = join(home, "skills");
const links = ["mynt", "mynt-help", "mynt-setup"].map((name) => {
  const target = resolve(
    import.meta.dirname,
    "../plugins/mynt-stack/skills",
    name,
  );
  const path = join(dir, name);
  const existing = lstatSync(path, { throwIfNoEntry: false });
  if (existing && (!existing.isSymbolicLink() || readlinkSync(path) !== target))
    throw new Error("Refusing to modify an unrelated skill at " + path);
  if (action === "install") lstatSync(join(target, "SKILL.md"));
  return { target, path, existing };
});

if (action === "install") mkdirSync(dir, { recursive: true });
for (const { target, path, existing } of links) {
  if (action === "install" && !existing) symlinkSync(target, path, "dir");
  if (action === "remove" && existing) unlinkSync(path);
}
