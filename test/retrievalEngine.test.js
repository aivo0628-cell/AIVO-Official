import test from "node:test";
import assert from "node:assert/strict";
import { KnowledgeIndex } from "../src/core/knowledge/knowledgeIndex.js";
import {
  RetrievalEngine,
  RetrievalError,
} from "../src/core/search/retrievalEngine.js";

test("retrieval ranks title matches above content matches", () => {
  const index = new KnowledgeIndex();
  index.add({ id: "content", title: "Guide", content: "AIVO privacy controls" });
  index.add({ id: "title", title: "AIVO privacy", content: "Personal assistant" });
  const engine = new RetrievalEngine({ index });

  const results = engine.retrieve("AIVO privacy");
  assert.equal(results[0].id, "title");
});

test("retrieval returns snippets and metadata", () => {
  const index = new KnowledgeIndex();
  index.add({
    id: "doc",
    title: "Data policy",
    content: "AIVO supports purpose-limited local data handling.",
    metadata: { source: "test" },
  });
  const engine = new RetrievalEngine({ index });

  const results = engine.retrieve("data");
  assert.equal(results[0].metadata.source, "test");
  assert.match(results[0].snippet, /data/i);
});

test("retrieval validates query and limit", () => {
  const index = new KnowledgeIndex();
  const engine = new RetrievalEngine({ index });
  assert.throws(() => engine.retrieve(" "), RetrievalError);
  assert.throws(() => engine.retrieve("aivo", { limit: 0 }), RetrievalError);
});
