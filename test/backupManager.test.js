import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createAivoBaseline } from "../src/app/aivo.js";
import { BackupManager, BackupManagerError } from "../src/core/storage/backupManager.js";

test("backup manager creates lists restores and deletes state", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-backup-"));
  const filePath = path.join(directory, "state.json");
  try {
    const first = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    first.profiles.create({ id: "user-1", displayName: "AIVO User" });
    first.applicationState.save();
    const backups = new BackupManager({
      stateStore: first.persistentState,
    });

    const backup = backups.create("nightly");
    assert.equal(backup.name, "nightly");
    assert.deepEqual(backups.list(), ["nightly"]);

    first.profiles.delete("user-1");
    first.applicationState.save();
    backups.restore("nightly");

    const second = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    assert.equal(second.applicationState.load(), true);
    assert.equal(second.profiles.get("user-1").displayName, "AIVO User");
    assert.equal(backups.delete("nightly"), true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("backup manager rejects missing and corrupted backups", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-backup-"));
  const filePath = path.join(directory, "state.json");
  try {
    const aivo = createAivoBaseline({
      passphrase: "test-passphrase-1234",
      persistentFilePath: filePath,
    });
    aivo.profiles.create({ id: "user-1", displayName: "AIVO User" });
    aivo.applicationState.save();
    const backups = new BackupManager({ stateStore: aivo.persistentState });

    assert.throws(() => backups.restore("missing"), BackupManagerError);
    const backup = backups.create("corrupt-check");
    const payload = aivo.persistentState.get(`backup:${backup.name}`);
    payload.sha256 = "invalid";
    aivo.persistentState.set(`backup:${backup.name}`, payload);
    assert.throws(() => backups.restore("corrupt-check"), /checksum mismatch/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
