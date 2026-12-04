import test from "node:test";
import assert from "node:assert/strict";
import {
  EventBus,
  PluginRegistry,
  PluginError,
} from "../src/core/plugins/pluginSystem.js";

test("event bus delivers payload to subscribers", async () => {
  const bus = new EventBus();
  const received = [];
  bus.on("aivo.test", (payload) => received.push(payload));
  await bus.emit("aivo.test", { value: 42 });
  assert.deepEqual(received, [{ value: 42 }]);
});

test("event subscription can be removed", async () => {
  const bus = new EventBus();
  let count = 0;
  const unsubscribe = bus.on("aivo.test", () => count++);
  unsubscribe();
  await bus.emit("aivo.test");
  assert.equal(count, 0);
});

test("once subscription runs only one time", async () => {
  const bus = new EventBus();
  let count = 0;
  bus.once("aivo.test", () => count++);
  await bus.emit("aivo.test");
  await bus.emit("aivo.test");
  assert.equal(count, 1);
});

test("plugin registry prevents duplicate ids", () => {
  const registry = new PluginRegistry();
  registry.register({ id: "notes", version: "1.0.0" });
  assert.equal(registry.get("notes").version, "1.0.0");
  assert.throws(
    () => registry.register({ id: "notes", version: "2.0.0" }),
    PluginError,
  );
});
