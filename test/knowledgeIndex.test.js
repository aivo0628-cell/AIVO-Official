import test from "node:test";
import assert from "node:assert/strict";
import {
  KnowledgeIndex,
  KnowledgeError,
} from "../src/core/knowledge/knowledgeIndex.js";

test("knowledge index adds and retrieves documents", () => {
  const index = new KnowledgeIndex();
  index.add({ id: "doc-1", title: "AIVO", content: "Personal AI operating system" });
  assert.equal(index.get("doc-1").title, "AIVO");
  assert.equal(index.count(), 1);
});

test("knowledge index searches titles and content", () => {
  const index = new KnowledgeIndex();
  index.add({ id: "doc-1", title: "Privacy", content: "Local-first data handling" });
  index.add({ id: "doc-2", title: "Security", content: "Capability authorization" });

  assert.equal(index.search("data").length, 1);
  assert.equal(index.search("security")[0].id, "doc-2");
});

test("knowledge index validates input and limits results", () => {
  const index = new KnowledgeIndex();
  assert.throws(() => index.add({ id: "", title: "A", content: "B" }), KnowledgeError);
  assert.throws(() => index.search(""), KnowledgeError);
  assert.throws(() => index.search("a", 0), KnowledgeError);
});

test("knowledge index deletes documents", () => {
  const index = new KnowledgeIndex();
  index.add({ id: "doc-1", title: "AIVO", content: "Personal AI" });
  assert.equal(index.delete("doc-1"), true);
  assert.equal(index.get("doc-1"), null);
});
