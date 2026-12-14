import { parseArgs } from "node:util";
import { codex, contractVersion } from "./adapter.ts";
import { normalize, RuntimeError } from "./errors.ts";

async function main() {
  const {
    values,
    positionals: [command, ...rest],
  } = parseArgs({
    allowPositionals: true,
    options: {
      profile: { type: "string", default: "routine" },
      model: { type: "string" },
      effort: { type: "string" },
      write: { type: "boolean", default: false },
    },
  });
  const task = rest.join(" ");
  const profile = values.profile;
  if (
    !["doctor", "plan", "run", "handoff"].includes(command) ||
    (profile !== "complex" && profile !== "routine") ||
    (command === "doctor" ? task : !task.trim())
  )
    throw new RuntimeError(
      "CONFIG_INVALID",
      "Usage: node src/cli.ts doctor | handoff SUMMARY | plan|run [--write] [--profile routine|complex] [--model ID] [--effort LEVEL] TASK",
    );
  const workspace = codex.detect();
  if (command === "handoff") return console.log(codex.handoff(workspace, task));
  const health = await codex.healthCheck(workspace);
  if (command === "doctor")
    return console.log(
      JSON.stringify({ contractVersion, workspace, ...health }, null, 2),
    );
  const route = codex.resolveModel(health.models, {
    profile,
    pin: values.model,
    effort: values.effort,
  });
  if (route.substitution) console.error(route.substitution);
  if (command === "plan")
    return console.log(
      JSON.stringify(
        {
          workspace,
          route,
          write: values.write,
          prompt: codex.renderInstructions(workspace, task),
        },
        null,
        2,
      ),
    );
  await codex.invoke(workspace, route, task, values.write);
}
main().catch((error) => {
  const failure = normalize(error);
  console.error(failure.code, failure.message);
  process.exitCode = 1;
});
