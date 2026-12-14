import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, parseTurn } from "../scripts/live.ts";
import fixtures from "./tasks.json" with { type: "json" };
import catalog from "../src/catalog.json" with { type: "json" };

test("Codex uses the last answer and requires a completed turn", () => {
  const stream = [
    {
      type: "item.completed",
      item: { type: "agent_message", text: "Checking" },
    },
    { type: "item.completed", item: { type: "agent_message", text: "B" } },
    {
      type: "turn.completed",
      usage: { input_tokens: 90, cached_input_tokens: 30, output_tokens: 5 },
    },
  ]
    .map((event) => JSON.stringify(event))
    .join("\n");
  assert.deepEqual(parseTurn(stream), {
    text: "B",
    usage: { input: 90, cached: 30, output: 5 },
  });
  assert.throws(
    () => parseTurn('{"type":"turn.failed","error":{"message":"rate limit"}}'),
    /rate limit/,
  );
});

test("live gate, exact count, usage, grade and errors with a simulated API", async (t) => {
  const previous = process.env;
  process.env = { ...previous, OPENAI_API_KEY: "test-only", MYNT_LIVE: "0" };
  t.after(() => {
    process.env = previous;
  });
  const fixture = fixtures[0];
  const profile = catalog.profiles.routine;
  const calls = t.mock.method(
    globalThis,
    "fetch",
    async (url: string, options: RequestInit) => {
      const body = JSON.parse(String(options.body));
      assert.equal(body.model, profile.model);
      assert.match(body.input, /Test Behavior/i);
      if (url.endsWith("/input_tokens"))
        return Response.json({ input_tokens: 100 });
      assert.equal(body.store, false);
      return Response.json({
        status: "completed",
        output: [
          { content: [{ type: "output_text", text: fixture.expected }] },
        ],
        usage: {
          input_tokens: 100,
          input_tokens_details: { cached_tokens: 0 },
          output_tokens: 10,
        },
      });
    },
  );
  assert.equal((await evaluate(profile, fixture)).error, "AUTH_REQUIRED");
  assert.equal(calls.mock.callCount(), 0);
  process.env.MYNT_LIVE = "1";
  const record = await evaluate(profile, fixture);
  assert.equal(record.countedInput, 100);
  assert.equal(record.success, true);
  assert.equal(record.estimatedStandardUsd, 0.0003);
  calls.mock.mockImplementation(
    async () => new Response(null, { status: 429 }),
  );
  assert.equal((await evaluate(profile, fixture)).error, "RATE_LIMITED");
});
