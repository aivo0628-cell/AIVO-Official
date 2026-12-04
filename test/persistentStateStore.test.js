import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  PersistentStateStore,
  PersistentStateStoreError,
} from "../src/core/storage/persistentStateStore.js";

test("persistent state store saves namespaced values across instances", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-state-"));
  const filePath = path.join(directory, "state.json");
  try {
    const first = new PersistentStateStore({
      passphrase: "test-passphrase-1234",
      filePath,
      namespace: "profile",
    });
    first.set("user-1", { name: "AIVO User", theme: "dark" });

    const second = new PersistentStateStore({
      passphrase: "test-passphrase-1234",
      filePath,
      namespace: "profile",
    });
    assert.deepEqual(
      second.get("user-1"),
      { name: "AIVO User", theme: "dark" },
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("persistent state store namespaces avoid key collisions", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-state-"));
  const filePath = path.join(directory, "state.json");
  try {
    const profiles = new PersistentStateStore({
      passphrase: "test-passphrase-1234",
      filePath,
      namespace: "profiles",
    });
    const memory = new PersistentStateStore({
      passphrase: "test-passphrase-1234",
      filePath,
      namespace: "memory",
    });
    profiles.set("primary", "profile-value");
    memory.set("primary", "memory-value");

    assert.equal(profiles.get("primary"), "profile-value");
    assert.equal(memory.get("primary"), "memory-value");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("persistent state store validates namespace and keys", () => {
  assert.throws(
    () =>
      new PersistentStateStore({
        passphrase: "test-passphrase-1234",
        namespace: "",
      }),
    PersistentStateStoreError,
  );
  const store = new PersistentStateStore({
    passphrase: "test-passphrase-1234",
  });
  assert.throws(() => store.set("", "value"), PersistentStateStoreError);
});
