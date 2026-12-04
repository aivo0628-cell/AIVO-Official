import test from "node:test";
import assert from "node:assert/strict";
import {
  Observability,
  ObservabilityError,
} from "../src/core/observability/observability.js";

test("observability records counters and gauges", () => {
  const observability = new Observability();
  observability.increment("requests");
  observability.increment("requests", 2);
  observability.gauge("queue.depth", 3);

  const snapshot = observability.snapshot();
  assert.equal(snapshot.counters.requests, 3);
  assert.equal(snapshot.gauges["queue.depth"], 3);
});

test("observability validates metric values", () => {
  const observability = new Observability();
  assert.throws(() => observability.increment("", 1), ObservabilityError);
  assert.throws(() => observability.increment("errors", -1), ObservabilityError);
  assert.throws(() => observability.gauge("cpu", Infinity), ObservabilityError);
});

test("observability records ended spans", () => {
  const observability = new Observability();
  const span = observability.startSpan("workflow");
  span.end();
  const snapshot = observability.snapshot();
  assert.equal(snapshot.spans.length, 1);
  assert.ok(snapshot.spans[0].endedAt);
});
