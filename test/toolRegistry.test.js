import test from "node:test";
import assert from "node:assert/strict";
import { ToolRegistry, ToolRegistryError } from "../src/core/tools/toolRegistry.js";
import { CapabilityManager } from "../src/core/security/capabilityManager.js";

test("tool registry invokes registered tools", async () => {
  const registry = new ToolRegistry();
  registry.register({
    id: "echo",
    async invoke(input) {
      return input;
    },
  });
  assert.equal(await registry.invoke({ id: "echo", input: "hello" }), "hello");
});

test("tool invocation requires its declared capability", async () => {
  const capabilities = new CapabilityManager();
  const registry = new ToolRegistry({ capabilityManager: capabilities });
  registry.register({
    id: "network",
    requiredCapability: "network.fetch",
    async invoke() {
      return "ok";
    },
  });

  await assert.rejects(
    () => registry.invoke({ id: "network", input: null }),
    /lacks network\.fetch/,
  );
  capabilities.grant({
    principal: "local-user",
    capability: "network.fetch",
    reason: "User enabled network access",
  });
  assert.equal(await registry.invoke({ id: "network", input: null }), "ok");
});

test("tool registry rejects duplicates and missing tools", async () => {
  const registry = new ToolRegistry();
  registry.register({ id: "echo", invoke: (value) => value });
  assert.throws(
    () => registry.register({ id: "echo", invoke: () => "duplicate" }),
    ToolRegistryError,
  );
  await assert.rejects(
    () => registry.invoke({ id: "missing", input: null }),
    ToolRegistryError,
  );
});
