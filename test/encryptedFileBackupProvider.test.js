import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  EncryptedFileBackupProvider,
  BackupStorageError,
} from "../src/core/storage/encryptedFileBackupProvider.js";

test("encrypted file backup provider writes reads lists and deletes", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-backups-"));
  try {
    const provider = new EncryptedFileBackupProvider({
      directory,
      passphrase: "test-passphrase-1234",
    });
    provider.write("nightly", { schemaVersion: 1, profiles: [] });

    assert.deepEqual(provider.list(), ["nightly"]);
    assert.deepEqual(
      provider.read("nightly"),
      { schemaVersion: 1, profiles: [] },
    );
    assert.equal(provider.delete("nightly"), true);
    assert.equal(provider.read("nightly"), null);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("encrypted file backup provider rejects unsafe names", () => {
  const provider = new EncryptedFileBackupProvider({
    directory: "unused",
    passphrase: "test-passphrase-1234",
  });
  assert.throws(() => provider.write("../escape", {}), BackupStorageError);
  assert.throws(() => provider.read("path/name"), BackupStorageError);
});

test("encrypted file backup provider rejects tampered backup files", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-backups-"));
  try {
    const provider = new EncryptedFileBackupProvider({
      directory,
      passphrase: "test-passphrase-1234",
    });
    provider.write("nightly", { profile: "AIVO" });

    const backupFile = path.join(directory, "nightly.aivo-backup.json");
    writeFileSync(backupFile, "{tampered");
    assert.throws(
      () => provider.read("nightly"),
      /Backup could not be authenticated|could not be read/,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
