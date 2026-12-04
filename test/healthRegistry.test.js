import test from "node:test";
import assert from "node:assert/strict";
import { HealthRegistry, HealthError } from "../src/core/health/healthRegistry.js";

test("health registry reports healthy checks", async () => {
  const health = new HealthRegistry();
  health.register("core", () => true);
  assert.deepEqual(await health.run(), { core: "healthy" });
});

test("health registry reports unhealthy checks without throwing", async () => {
  const health = new HealthRegistry();
  health.register("memory", () => { throw new Error("Low memory"); });
  const report = await health.run();
  assert.equal(report.memory.status, "unhealthy");
  assert.equal(report.memory.error, "Low memory");
});

test("health registry rejects duplicates and invalid checks", () => {
  const health = new HealthRegistry();
  health.register("core", () => true);
  assert.throws(() => health.register("core", () => true), HealthError);
  assert.throws(() => health.register("", () => true), HealthError);
});
