import test from "node:test";
import assert from "node:assert/strict";
import { SseHub, SseHubError } from "../src/core/backend/sseHub.js";

test("SSE hub subscribes, publishes, and unsubscribes", () => {
  const hub = new SseHub();
  const received = [];
  const unsubscribe = hub.subscribe((event) => received.push(event));
  hub.publish({ type: "ready", data: { status: "ok" } });

  assert.equal(received.length, 1);
  assert.equal(hub.listenerCount(), 1);
  unsubscribe();
  assert.equal(hub.listenerCount(), 0);
});

test("SSE hub formats named and data events", () => {
  const hub = new SseHub();
  const text = hub.formatEvent({
    event: "update",
    id: "1",
    data: { status: "ready" },
  });
  assert.match(text, /^event: update\n/);
  assert.match(text, /id: 1\n/);
  assert.match(text, /data: {"status":"ready"}\n\n$/);
});

test("SSE hub validates listeners and events", () => {
  const hub = new SseHub();
  assert.throws(() => hub.subscribe(null), SseHubError);
  assert.throws(() => hub.publish(null), SseHubError);
  assert.throws(() => hub.formatEvent(null), SseHubError);
});
