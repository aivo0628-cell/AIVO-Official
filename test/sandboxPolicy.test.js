import test from "node:test";
import assert from "node:assert/strict";
import { SandboxPolicy, SandboxError } from "../src/core/agents/sandboxPolicy.js";

test("sandbox denies capabilities that are not allowlisted", () => {
  const sandbox = new SandboxPolicy({ allowedCapabilities: ["memory.read"] });
  assert.throws(
    () => sandbox.assertAllowed("filesystem.write"),
    SandboxError,
  );
});

test("sandbox executes only an explicitly allowed capability", async () => {
  const sandbox = new SandboxPolicy({ allowedCapabilities: ["memory.read"] });
  assert.equal(
    await sandbox.execute("memory.read", () => "safe"),
    "safe",
  );
});

test("explicit deny overrides allow", () => {
  const sandbox = new SandboxPolicy({
    allowedCapabilities: ["network.fetch"],
    deniedCapabilities: ["network.fetch"],
  });
  assert.throws(
    () => sandbox.assertAllowed("network.fetch"),
    SandboxError,
  );
  assert.deepEqual(sandbox.snapshot().denied, ["network.fetch"]);
});
