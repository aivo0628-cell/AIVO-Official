import test from "node:test";
import assert from "node:assert/strict";
import {
  IntelligenceRuntime,
  IntelligenceError,
} from "../src/core/intelligence/runtime.js";

test("runtime requires a provider before completion", async () => {
  const runtime = new IntelligenceRuntime();
  await assert.rejects(
    () => runtime.complete({ prompt: "Hello" }),
    IntelligenceError,
  );
});

test("runtime routes prompts to a registered provider", async () => {
  const runtime = new IntelligenceRuntime();
  runtime.register({
    id: "test-local",
    async complete({ prompt }) {
      return { text: `Echo: ${prompt}` };
    },
  });

  const result = await runtime.complete({
    providerId: "test-local",
    prompt: "Hello",
  });
  assert.equal(result.providerId, "test-local");
  assert.equal(result.text, "Echo: Hello");
});

test("runtime rejects invalid provider implementations", () => {
  const runtime = new IntelligenceRuntime();
  assert.throws(
    () => runtime.register({ id: "broken" }),
    IntelligenceError,
  );
});

test("runtime rejects invalid provider responses", async () => {
  const runtime = new IntelligenceRuntime();
  runtime.register({
    id: "broken",
    async complete() {
      return { text: null };
    },
  });

  await assert.rejects(
    () => runtime.complete({ providerId: "broken", prompt: "Hello" }),
    IntelligenceError,
  );
});

test("fallback routing tries providers in order", async () => {
  const runtime = new IntelligenceRuntime();
  runtime.register({
    id: "primary",
    async complete() {
      throw new Error("Primary unavailable");
    },
  });
  runtime.register({
    id: "secondary",
    async complete({ prompt }) {
      return { text: `Fallback: ${prompt}` };
    },
  });

  const result = await runtime.completeWithFallback({
    providerIds: ["primary", "secondary"],
    prompt: "Hello",
  });
  assert.equal(result.providerId, "secondary");
  assert.equal(result.text, "Fallback: Hello");
});

test("fallback routing reports all provider failures", async () => {
  const runtime = new IntelligenceRuntime();
  runtime.register({
    id: "only",
    async complete() {
      throw new Error("Unavailable");
    },
  });

  await assert.rejects(
    () =>
      runtime.completeWithFallback({
        providerIds: ["only"],
        prompt: "Hello",
      }),
    /All fallback providers failed/,
  );
});
