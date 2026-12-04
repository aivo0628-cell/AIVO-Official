import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";
import {
  mkdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

export class VaultError extends Error {
  constructor(message) {
    super(message);
    this.name = "VaultError";
  }
}

export class EncryptedVault {
  constructor({ passphrase, filePath = null }) {
    if (typeof passphrase !== "string" || passphrase.length < 16) {
      throw new VaultError("Vault passphrase must contain at least 16 characters");
    }
    this._key = scryptSync(passphrase, "AIVO-v1", 32);
    this._records = new Map();
    this._filePath = filePath;
    this._load();
  }

  set(key, value) {
    this._requireKey(key);
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this._key, iv);
    const plaintext = Buffer.from(JSON.stringify(value), "utf8");
    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const tag = cipher.getAuthTag();
    this._records.set(key, {
      iv: iv.toString("base64"),
      tag: tag.toString("base64"),
      ciphertext: ciphertext.toString("base64"),
    });
    this._persist();
  }

  get(key) {
    this._requireKey(key);
    const record = this._records.get(key);
    if (!record) {
      return null;
    }
    try {
      const decipher = createDecipheriv(
        "aes-256-gcm",
        this._key,
        Buffer.from(record.iv, "base64"),
      );
      decipher.setAuthTag(Buffer.from(record.tag, "base64"));
      const plaintext = Buffer.concat([
        decipher.update(Buffer.from(record.ciphertext, "base64")),
        decipher.final(),
      ]);
      return JSON.parse(plaintext.toString("utf8"));
    } catch {
      throw new VaultError("Vault record authentication failed");
    }
  }

  delete(key) {
    this._requireKey(key);
    const deleted = this._records.delete(key);
    if (deleted) this._persist();
    return deleted;
  }

  reload() {
    this._records.clear();
    this._load();
  }

  _load() {
    if (!this._filePath) return;
    try {
      const payload = JSON.parse(readFileSync(this._filePath, "utf8"));
      if (payload.version !== 1 ||
          payload.records === null ||
          typeof payload.records !== "object" ||
          Array.isArray(payload.records)) {
        throw new VaultError("Unsupported vault file format");
      }
      for (const [key, record] of Object.entries(payload.records)) {
        if (!record ||
            typeof record.iv !== "string" ||
            typeof record.tag !== "string" ||
            typeof record.ciphertext !== "string") {
          throw new VaultError("Invalid vault record");
        }
        this._records.set(key, record);
      }
    } catch (error) {
      if (error.code === "ENOENT") return;
      if (error instanceof VaultError) throw error;
      throw new VaultError("Vault file could not be read");
    }
  }

  _persist() {
    if (!this._filePath) return;
    const directory = path.dirname(this._filePath);
    mkdirSync(directory, { recursive: true });
    const payload = {
      version: 1,
      records: Object.fromEntries(this._records),
    };
    const temporaryPath = `${this._filePath}.tmp-${process.pid}-${randomBytes(6).toString("hex")}`;
    try {
      writeFileSync(temporaryPath, JSON.stringify(payload), { encoding: "utf8", mode: 0o600 });
      renameSync(temporaryPath, this._filePath);
    } catch (error) {
      try {
        unlinkSync(temporaryPath);
      } catch {}
      throw new VaultError("Vault file could not be persisted");
    }
  }

  _requireKey(key) {
    if (typeof key !== "string" || key.trim().length === 0) {
      throw new VaultError("Vault key is required");
    }
  }
}
