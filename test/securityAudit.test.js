import test from "node:test";
import assert from "node:assert/strict";
import { createAivoBaseline } from "../src/app/aivo.js";

test("baseline security invariant: microphone is off", () => {
  const aivo = createAivoBaseline();
  assert.equal(aivo.microphone.isActive(), false);
});

test("baseline security invariant: unknown capabilities are denied", () => {
  const aivo = createAivoBaseline();
  assert.throws(
    () => aivo.capabilities.require({ principal: "unknown", capability: "filesystem.write" }),
    /Denied/,
  );
});
