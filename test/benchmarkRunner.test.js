import test from "node:test";
import assert from "node:assert/strict";
import { BenchmarkRunner, BenchmarkError } from "../src/core/performance/benchmarkRunner.js";

test("benchmark runner measures named operations", async () => {
  const runner = new BenchmarkRunner({ now: (() => {
    let value = 0n;
    return () => {
      value += 1_000_000n;
      return value;
    };
  })() });
  const benchmark = await runner.measure("test", () => 42);
  assert.equal(benchmark.name, "test");
  assert.equal(benchmark.result, 42);
  assert.equal(benchmark.elapsedMs, 1);
});

test("benchmark runner validates names and operations", async () => {
  const runner = new BenchmarkRunner();
  await assert.rejects(() => runner.measure("", () => {}), BenchmarkError);
  await assert.rejects(() => runner.measure("test", null), BenchmarkError);
});
