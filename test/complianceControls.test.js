import test from "node:test";
import assert from "node:assert/strict";
import { ComplianceControls, ComplianceError } from "../src/core/privacy/complianceControls.js";

test("compliance controls register privacy requests", () => {
  const controls = new ComplianceControls();
  controls.createRequest({ id: "req-1", principal: "user-1", type: "delete", reason: "User request" });
  assert.equal(controls.get("req-1").status, "pending");
});

test("compliance controls validate type and status", () => {
  const controls = new ComplianceControls();
  assert.throws(
    () => controls.createRequest({ id: "req-1", principal: "user-1", type: "sell", reason: "No" }),
    ComplianceError,
  );
  controls.createRequest({ id: "req-1", principal: "user-1", type: "access", reason: "User request" });
  controls.update("req-1", "completed");
  assert.equal(controls.get("req-1").status, "completed");
});
