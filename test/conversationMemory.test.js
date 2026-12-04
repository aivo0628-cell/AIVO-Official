import test from "node:test";
import assert from "node:assert/strict";
import {
  ConversationMemory,
  MemoryError,
} from "../src/core/memory/conversationMemory.js";

test("conversation memory appends and lists messages", () => {
  const memory = new ConversationMemory();
  memory.append({ role: "user", content: "Hello" });
  memory.append({ role: "assistant", content: "Hi", metadata: { provider: "test" } });

  assert.equal(memory.list().length, 2);
  assert.equal(memory.list()[1].metadata.provider, "test");
});

test("conversation memory enforces role and content", () => {
  const memory = new ConversationMemory();
  assert.throws(
    () => memory.append({ role: "unknown", content: "Hello" }),
    MemoryError,
  );
  assert.throws(
    () => memory.append({ role: "user", content: "" }),
    MemoryError,
  );
});

test("conversation memory applies a bounded limit", () => {
  const memory = new ConversationMemory({ limit: 2 });
  memory.append({ role: "user", content: "one" });
  memory.append({ role: "user", content: "two" });
  memory.append({ role: "user", content: "three" });

  assert.deepEqual(
    memory.list().map((message) => message.content),
    ["two", "three"],
  );
});

test("conversation memory searches and clears explicitly", () => {
  const memory = new ConversationMemory();
  memory.append({ role: "user", content: "Plan a trip" });
  memory.append({ role: "assistant", content: "Where would you like to go?" });

  assert.equal(memory.search("trip").length, 1);
  assert.equal(memory.clear("User requested deletion"), 2);
  assert.equal(memory.list().length, 0);
});
