import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { once } from "node:events";
import pkg from "../package.json" with { type: "json" };

// Discovery only. Never start a model turn or respond to approval requests here.
export async function discover(
  method: "model/list" | "skills/list",
  cwd: string,
  env = process.env,
) {
  const server = spawn("codex", ["app-server", "--stdio"], {
    cwd,
    env,
    stdio: ["pipe", "pipe", "ignore"],
    timeout: 30000,
  });
  await once(server, "spawn");
  server.stdin.on("error", (error) => server.stdout.destroy(error));
  const lines = createInterface({ input: server.stdout });
  const stream = lines[Symbol.asyncIterator]();
  let id = 0;
  function send(message: object) {
    server.stdin.write(JSON.stringify(message) + "\n");
  }
  async function request(method: string, params: object) {
    send({ id: ++id, method, params });
    while (true) {
      const next = await stream.next();
      if (next.done) throw new Error("Codex app-server session lost");
      const msg = JSON.parse(next.value);
      if (msg.id !== id || msg.method) continue;
      if (msg.error) throw new Error(msg.error.message, { cause: msg.error });
      return msg.result;
    }
  }
  try {
    await request("initialize", {
      clientInfo: { name: "mynt_stack", version: pkg.version },
    });
    send({ method: "initialized", params: {} });
    if (method === "skills/list")
      return (await request(method, { cwds: [cwd], forceReload: true }))
        .data[0];
    const data: unknown[] = [];
    let cursor: string | null = null;
    do {
      const page = await request(method, { cursor, includeHidden: false });
      if (
        !Array.isArray(page?.data) ||
        (page.nextCursor && page.nextCursor === cursor)
      )
        throw new Error("Invalid model list page");
      data.push(...page.data);
      cursor = page.nextCursor;
    } while (cursor);
    return data;
  } finally {
    lines.close();
    server.stdin.end();
    server.kill();
  }
}
