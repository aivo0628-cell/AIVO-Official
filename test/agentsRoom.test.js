import test from "node:test";
import assert from "node:assert/strict";
import { AgentRuntime } from "../src/core/agents/agentRuntime.js";
import { AgentsRoom, AgentsRoomError } from "../src/core/agents/agentsRoom.js";

test("agents room lists members and status", () => {
  const runtime = new AgentRuntime();
  const room = new AgentsRoom({ runtime });
  room.join({ id: "echo", name: "Echo Agent" });

  assert.deepEqual(room.list(), [
    { id: "echo", name: "Echo Agent", role: "assistant", status: "idle" },
  ]);
});

test("agents room submits work and tracks completion", async () => {
  const runtime = new AgentRuntime();
  runtime.register({ id: "echo", async run(input) { return input; } });
  const room = new AgentsRoom({ runtime });
  room.join({ id: "echo", name: "Echo Agent" });

  assert.equal(await room.submit({ agentId: "echo", input: "hello" }), "hello");
  assert.equal(room.list()[0].status, "done");
});

test("agents room marks failures blocked", async () => {
  const runtime = new AgentRuntime();
  runtime.register({
    id: "fail",
    async run() { throw new Error("Failed"); },
  });
  const room = new AgentsRoom({ runtime });
  room.join({ id: "fail", name: "Fail Agent" });

  await assert.rejects(() => room.submit({ agentId: "fail", input: null }), /Failed/);
  assert.equal(room.list()[0].status, "blocked");
});

test("agents room rejects duplicate and unknown agents", async () => {
  const room = new AgentsRoom({ runtime: new AgentRuntime() });
  room.join({ id: "echo", name: "Echo" });
  assert.throws(() => room.join({ id: "echo", name: "Duplicate" }), AgentsRoomError);
  await assert.rejects(
    () => room.submit({ agentId: "missing", input: null }),
    AgentsRoomError,
  );
});
