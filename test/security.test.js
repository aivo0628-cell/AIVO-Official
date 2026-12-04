import test from "node:test";
import assert from "node:assert/strict";
import { AuditLogger } from "../src/core/security/auditLogger.js";
import {
  CapabilityManager,
  SecurityError,
} from "../src/core/security/capabilityManager.js";

test("capabilities are denied by default", () => {
  const audit = new AuditLogger();
  const manager = new CapabilityManager({ audit });

  assert.throws(
    () => manager.require({ principal: "assistant", capability: "microphone.capture" }),
    SecurityError,
  );
  assert.equal(audit.entries()[0].allowed, false);
});

test("grants enable only the named capability", () => {
  const manager = new CapabilityManager();
  manager.grant({
    principal: "voice-agent",
    capability: "microphone.capture",
    reason: "User requested dictation",
  });

  assert.doesNotThrow(() =>
    manager.require({
      principal: "voice-agent",
      capability: "microphone.capture",
      reason: "Starting active dictation",
    }),
  );
  assert.throws(
    () =>
      manager.require({
        principal: "voice-agent",
        capability: "filesystem.write",
      }),
    SecurityError,
  );
});

test("revoking a grant immediately denies access", () => {
  const manager = new CapabilityManager();
  manager.grant({
    principal: "assistant",
    capability: "filesystem.read",
    reason: "Project inspection",
  });
  manager.revoke({
    principal: "assistant",
    capability: "filesystem.read",
    reason: "Task complete",
  });

  assert.throws(
    () => manager.require({ principal: "assistant", capability: "filesystem.read" }),
    SecurityError,
  );
});

test("expired grants are denied and removed", () => {
  const manager = new CapabilityManager();
  manager.grant({
    principal: "assistant",
    capability: "network.fetch",
    reason: "Single check",
    expiresAt: "2000-01-01T00:00:00.000Z",
  });

  assert.throws(
    () => manager.require({ principal: "assistant", capability: "network.fetch" }),
    SecurityError,
  );
});

test("audit logger redacts credentials", () => {
  const audit = new AuditLogger();
  const result = audit.record({
    action: "test",
    reason: "Authorization=secret-value Bearer abc123",
  });

  assert.match(result.reason, /\[REDACTED\]/);
  assert.doesNotMatch(result.reason, /secret-value|abc123/);
});
