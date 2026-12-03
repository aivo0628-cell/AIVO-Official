import test from "node:test";
import assert from "node:assert/strict";
import { AgentRuntime, AgentRuntimeError } from "../src/core/agents/agentRuntime.js";
import { CapabilityManager } from "../src/core/security/capabilityManager.js";

test("agent runtime executes a registered agent", async () => {
  const runtime = new AgentRuntime();
  runtime.register({
    id: "echo",
    async run(input) {
      return `Echo: ${input}`;
    },
  });

  assert.equal(await runtime.run({ agentId: "echo", input: "Hello" }), "Echo: Hello");
});

test("agent runtime enforces required capabilities", async () => {
  const capabilities = new CapabilityManager();
  const runtime = new AgentRuntime({ capabilityManager: capabilities });
  runtime.register({
    id: "voice",
    requiredCapabilities: ["microphone.capture"],
    async run() {
      return "capturing";
    },
  });

  await assert.rejects(
    () => runtime.run({ agentId: "voice", input: null }),
    /lacks microphone\.capture/,
  );
  capabilities.grant({
    principal: "local-user",
    capability: "microphone.capture",
    reason: "User started voice capture",
  });
  assert.equal(await runtime.run({ agentId: "voice", input: null }), "capturing");
});

test("agent runtime rejects missing and duplicate agents", async () => {
  const runtime = new AgentRuntime();
  await assert.rejects(
    () => runtime.run({ agentId: "missing", input: null }),
    AgentRuntimeError,
  );
  runtime.register({ id: "echo", run: () => "ok" });
  assert.throws(
    () => runtime.register({ id: "echo", run: () => "duplicate" }),
    AgentRuntimeError,
  );
});
