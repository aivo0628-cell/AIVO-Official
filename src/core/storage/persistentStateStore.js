import { EncryptedVault, VaultError } from "./encryptedVault.js";

export class PersistentStateStoreError extends Error {
  constructor(message) {
    super(message);
    this.name = "PersistentStateStoreError";
  }
}

export class PersistentStateStore {
  constructor({ passphrase, filePath, namespace = "aivo" }) {
    if (typeof namespace !== "string" || namespace.trim().length === 0) {
      throw new PersistentStateStoreError("State namespace is required");
    }
    this.namespace = namespace;
    this.vault = new EncryptedVault({ passphrase, filePath });
  }

  set(key, value) {
    this._requireKey(key);
    this.vault.set(this._key(key), value);
  }

  get(key) {
    this._requireKey(key);
    return this.vault.get(this._key(key));
  }

  delete(key) {
    this._requireKey(key);
    return this.vault.delete(this._key(key));
  }

  reload() {
    this.vault.reload();
  }

  _key(key) {
    if (typeof key !== "string" || key.trim().length === 0) {
      throw new PersistentStateStoreError("State key is required");
    }
    return `${this.namespace}:${key}`;
  }

  _requireKey(key) {
    this._key(key);
  }
}
