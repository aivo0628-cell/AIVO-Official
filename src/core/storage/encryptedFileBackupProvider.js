import {
  existsSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
} from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { EncryptedVault, VaultError } from "./encryptedVault.js";

export class BackupStorageError extends Error {
  constructor(message) {
    super(message);
    this.name = "BackupStorageError";
  }
}

export class EncryptedFileBackupProvider {
  constructor({ directory, passphrase }) {
    if (typeof directory !== "string" || directory.trim().length === 0) {
      throw new BackupStorageError("Backup directory is required");
    }
    if (typeof passphrase !== "string" || passphrase.length < 16) {
      throw new BackupStorageError("Backup passphrase must contain at least 16 characters");
    }
    this.directory = directory;
    this.passphrase = passphrase;
  }

  write(name, snapshot) {
    this._requireName(name);
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
      throw new BackupStorageError("Backup snapshot is required");
    }
    mkdirSync(this.directory, { recursive: true });
    const payload = {
      schemaVersion: 1,
      snapshot,
      sha256: this._hash(snapshot),
    };
    const vault = new EncryptedVault({
      passphrase: this.passphrase,
      filePath: this._filePath(name),
    });
    vault.set("snapshot", payload);
    return {
      name,
      sha256: payload.sha256,
    };
  }

  read(name) {
    this._requireName(name);
    const filePath = this._filePath(name);
    if (!existsSync(filePath)) return null;
    try {
      const vault = new EncryptedVault({
        passphrase: this.passphrase,
        filePath,
      });
      const payload = vault.get("snapshot");
      if (!payload ||
          payload.schemaVersion !== 1 ||
          typeof payload.snapshot !== "object" ||
          typeof payload.sha256 !== "string") {
        throw new BackupStorageError("Invalid backup payload");
      }
      if (this._hash(payload.snapshot) !== payload.sha256) {
        throw new BackupStorageError("Backup checksum mismatch");
      }
      return payload.snapshot;
    } catch (error) {
      if (error instanceof BackupStorageError) throw error;
      if (error instanceof VaultError) {
        throw new BackupStorageError("Backup could not be authenticated");
      }
      throw new BackupStorageError("Backup could not be read");
    }
  }

  delete(name) {
    this._requireName(name);
    const filePath = this._filePath(name);
    if (!existsSync(filePath)) return false;
    unlinkSync(filePath);
    return true;
  }

  list() {
    if (!existsSync(this.directory)) return [];
    return readdirSync(this.directory)
      .filter((file) => file.endsWith(".aivo-backup.json"))
      .map((file) => file.slice(0, -".aivo-backup.json".length))
      .sort();
  }

  _filePath(name) {
    return path.join(this.directory, `${name}.aivo-backup.json`);
  }

  _requireName(name) {
    if (typeof name !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) {
      throw new BackupStorageError("Invalid backup name");
    }
  }

  _hash(snapshot) {
    return createHash("sha256")
      .update(JSON.stringify(snapshot))
      .digest("hex");
  }
}
