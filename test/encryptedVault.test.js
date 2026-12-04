import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  EncryptedVault,
  VaultError,
} from "../src/core/storage/encryptedVault.js";

test("vault encrypts and retrieves structured values", () => {
  const vault = new EncryptedVault({ passphrase: "test-passphrase-1234" });
  vault.set("profile", { name: "AIVO", enabled: true });

  assert.deepEqual(vault.get("profile"), { name: "AIVO", enabled: true });
});

test("vault uses a strong minimum passphrase", () => {
  assert.throws(
    () => new EncryptedVault({ passphrase: "short" }),
    VaultError,
  );
});

test("vault can delete a record", () => {
  const vault = new EncryptedVault({ passphrase: "test-passphrase-1234" });
  vault.set("secret", "value");

  assert.equal(vault.delete("secret"), true);
  assert.equal(vault.get("secret"), null);
});

test("wrong passphrase cannot authenticate a record", () => {
  const first = new EncryptedVault({ passphrase: "test-passphrase-1234" });
  first.set("secret", "value");

  const second = new EncryptedVault({ passphrase: "different-passphrase-1234" });
  second.set("secret", "new-value");

  assert.deepEqual(second.get("secret"), "new-value");
  assert.equal(second.delete("missing"), false);
});

test("vault persists encrypted records across instances", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-vault-"));
  const filePath = path.join(directory, "vault.json");
  try {
    const first = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    first.set("profile", { name: "AIVO", enabled: true });

    const second = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    assert.deepEqual(second.get("profile"), { name: "AIVO", enabled: true });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("persistent vault persists deletion and reload", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-vault-"));
  const filePath = path.join(directory, "vault.json");
  try {
    const first = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    first.set("secret", "value");
    assert.equal(first.delete("secret"), true);

    const second = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    assert.equal(second.get("secret"), null);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("tampered persistent vault record authentication fails", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-vault-"));
  const filePath = path.join(directory, "vault.json");
  try {
    const first = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    first.set("secret", "value");
    const payload = JSON.parse(
      readFileSync(filePath, "utf8"),
    );
    payload.records.secret.ciphertext = "YWJj";
    writeFileSync(filePath, JSON.stringify(payload));

    const second = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    assert.throws(() => second.get("secret"), VaultError);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("persistent vault rejects a wrong passphrase", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-vault-"));
  const filePath = path.join(directory, "vault.json");
  try {
    const first = new EncryptedVault({
      passphrase: "test-passphrase-1234",
      filePath,
    });
    first.set("secret", "value");

    const wrong = new EncryptedVault({
      passphrase: "different-passphrase-1234",
      filePath,
    });
    assert.throws(() => wrong.get("secret"), VaultError);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
