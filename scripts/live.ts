import { readFileSync } from "node:fs";
import { estimate, type Selection, type Tokens } from "../src/models.ts";
import { normalize, RuntimeError } from "../src/errors.ts";
import catalog from "../src/catalog.json" with { type: "json" };
import tasks from "../tests/tasks.json" with { type: "json" };

type Completion = {
  status: string;
  usage: {
    input_tokens: number;
    input_tokens_details: { cached_tokens: number };
    output_tokens: number;
  };
  output: { content?: { type: string; text?: string }[] }[];
};

async function post<T>(endpoint: string, body: object) {
  const key = process.env.OPENAI_API_KEY;
  if (!key || process.env.MYNT_LIVE !== "1")
    throw new RuntimeError(
      "AUTH_REQUIRED",
      "Set MYNT_LIVE=1 and OPENAI_API_KEY for billed API evaluations",
    );
  const response = await fetch(
    "https://api.openai.com/v1/responses" + endpoint,
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120000),
    },
  );
  if (!response.ok) throw new Error("Responses API HTTP " + response.status);
  return response.json() as Promise<T>;
}

export async function evaluate(
  { model, effort }: Selection,
  fixture: (typeof tasks)[number],
) {
  const skill = readFileSync(
    `plugins/mynt-stack/skills/${fixture.skill}/SKILL.md`,
    "utf8",
  );
  const request = { model, input: skill + "\n\n" + fixture.question };
  let usage: Tokens | null = null;
  let estimatedStandardUsd: number | null = null;
  let countedInput: number | null = null;
  const start = performance.now();
  let success = false;
  let error: string | null = null;
  try {
    countedInput = (
      await post<{ input_tokens: number }>("/input_tokens", request)
    ).input_tokens;
    if (
      typeof countedInput !== "number" ||
      !Number.isSafeInteger(countedInput) ||
      countedInput < 1
    )
      throw new Error("Invalid token count");
    const result = await post<Completion>("", {
      ...request,
      reasoning: { effort },
      max_output_tokens: 2048,
      store: false,
      service_tier: "default",
    });
    const tokens = {
      input: result.usage.input_tokens,
      cached: result.usage.input_tokens_details.cached_tokens,
      output: result.usage.output_tokens,
    };
    estimatedStandardUsd = estimate(model, tokens);
    usage = tokens;
    const text = result.output
      .flatMap((item) => item.content ?? [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text)
      .join("");
    success = result.status === "completed" && text.trim() === fixture.expected;
  } catch (cause) {
    error = normalize(cause).code;
  }
  return {
    model,
    effort,
    task: fixture.task,
    success,
    tests: { exactAnswer: success },
    countedInput,
    usage,
    latencyMs: Math.round(performance.now() - start),
    estimatedStandardUsd,
    toolFailures: [],
    manualScore: null,
    error,
  };
}
if (import.meta.main) {
  const [model, effort = "medium"] = process.argv.slice(2);
  if (!process.env.OPENAI_API_KEY || process.env.MYNT_LIVE !== "1") {
    console.error(
      "Set MYNT_LIVE=1 and OPENAI_API_KEY for billed API evaluations",
    );
    process.exitCode = 1;
  } else {
    for (const profile of model
      ? [{ model, effort }]
      : Object.values(catalog.profiles)) {
      for (const fixture of tasks) {
        const result = await evaluate(profile, fixture);
        console.log(JSON.stringify(result));
        if (!result.success) process.exitCode = 1;
      }
    }
  }
}
