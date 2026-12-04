import test from "node:test";
import assert from "node:assert/strict";
import { KnowledgeIndex } from "../src/core/knowledge/knowledgeIndex.js";

test("baseline knowledge index handles a bounded workload", () => {
  const index = new KnowledgeIndex();
  for (let i = 0; i < 1000; i++) {
    index.add({ id: `doc-${i}`, title: `Document ${i}`, content: "AIVO local retrieval test" });
  }
  const started = Date.now();
  assert.equal(index.search("retrieval", 100).length, 100);
  assert.ok(Date.now() - started < 1000);
});
