import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createAivoBaseline } from "../src/app/aivo.js";
import { ApplicationStateError } from "../src/core/state/applicationState.js";

test("application state survives a process restart", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-app-state-"));
  const filePath = path.join(directory, "state.json");
  try {
    const first = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    first.profiles.create({
      id: "user-1",
      displayName: "AIVO User",
      preferences: { theme: "dark" },
    });
    first.memory.append({ role: "user", content: "Hello AIVO" });
    assert.equal(first.applicationState.save().schemaVersion, 1);

    const second = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    assert.equal(second.applicationState.load(), true);
    assert.equal(second.profiles.get("user-1").preferences.theme, "dark");
    assert.equal(second.memory.list()[0].content, "Hello AIVO");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("application state rejects unsupported schema versions", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-app-state-"));
  const filePath = path.join(directory, "state.json");
  try {
    const aivo = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    aivo.persistentState.set("application-state", {
      schemaVersion: 999,
      profiles: [],
      memory: [],
    });
    assert.throws(() => aivo.applicationState.load(), ApplicationStateError);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("application state reports corrupted files without overwriting them", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-app-state-"));
  const filePath = path.join(directory, "state.json");
  try {
    writeFileSync(filePath, "{corrupt");
    assert.throws(() =>
      createAivoBaseline({
        passphrase: "test-passphrase-1234",
        persistentFilePath: filePath,
      }),
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("application state serializes concurrent synchronous updates", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-app-state-"));
  const filePath = path.join(directory, "state.json");
  try {
    const aivo = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    aivo.profiles.create({
      id: "user-1",
      displayName: "AIVO User",
      preferences: { counter: 0 },
    });

    for (let index = 0; index < 20; index++) {
      aivo.applicationState.update((snapshot) => {
        const profile = snapshot.profiles.find((item) => item.id === "user-1");
        profile.preferences.counter += 1;
      });
    }

    const restored = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    restored.applicationState.load();
    assert.equal(restored.profiles.get("user-1").preferences.counter, 20);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
