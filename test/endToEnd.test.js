import test from "node:test";
import assert from "node:assert/strict";
import { createAivoBaseline } from "../src/app/aivo.js";

test("AIVO core end-to-end baseline integrates security, memory, and retrieval", async () => {
  const aivo = createAivoBaseline();
  aivo.knowledge.add({ id: "doc", title: "AIVO", content: "Private local assistant" });
  aivo.memory.append({ role: "user", content: "Find AIVO" });
  const result = aivo.retrieval.retrieve("AIVO");

  assert.equal(aivo.microphone.isActive(), false);
  assert.equal(aivo.memory.list().length, 1);
  assert.equal(result[0].id, "doc");
});

test("file-backed baseline requires an explicit vault passphrase", () => {
  assert.throws(
    () => createAivoBaseline({ persistentFilePath: "unused-vault.json" }),
    /File-backed persistence requires an explicit vault passphrase/,
  );
});
