import { createHash } from "node:crypto";

export class BackupManagerError extends Error {
  constructor(message) {
    super(message);
    this.name = "BackupManagerError";
  }
}

export class BackupManager {
  constructor({ stateStore }) {
    if (!stateStore ||
        typeof stateStore.get !== "function" ||
        typeof stateStore.set !== "function" ||
        typeof stateStore.delete !== "function") {
      throw new BackupManagerError("A persistent state store is required");
    }
    this.store = stateStore;
  }

  create(name) {
    this._requireName(name);
    const applicationState = this.store.get("application-state");
    if (applicationState === null) {
      throw new BackupManagerError("No application state is available to back up");
    }
    const payload = {
      schemaVersion: 1,
      name,
      createdAt: new Date().toISOString(),
      applicationState,
      sha256: this._hash(applicationState),
    };
    this.store.set(this._backupKey(name), payload);

    const index = this._index();
    if (!index.includes(name)) {
      index.push(name);
      this.store.set("backup-index", index);
    }
    return { name, createdAt: payload.createdAt, sha256: payload.sha256 };
  }

  get(name) {
    this._requireName(name);
    const payload = this.store.get(this._backupKey(name));
    if (payload === null) return null;
    this._validate(payload);
    return {
      name: payload.name,
      createdAt: payload.createdAt,
      sha256: payload.sha256,
    };
  }

  restore(name) {
    this._requireName(name);
    const payload = this.store.get(this._backupKey(name));
    if (payload === null) {
      throw new BackupManagerError(`Backup not found: ${name}`);
    }
    this._validate(payload);
    this.store.set("application-state", payload.applicationState);
  }

  delete(name) {
    this._requireName(name);
    const deleted = this.store.delete(this._backupKey(name));
    if (deleted) {
      const index = this._index().filter((item) => item !== name);
      this.store.set("backup-index", index);
    }
    return deleted;
  }

  list() {
    return [...this._index()];
  }

  _index() {
    const index = this.store.get("backup-index");
    return Array.isArray(index) ? [...index] : [];
  }

  _validate(payload) {
    if (!payload ||
        typeof payload !== "object" ||
        payload.schemaVersion !== 1 ||
        typeof payload.applicationState !== "object" ||
        payload.applicationState === null ||
        typeof payload.sha256 !== "string") {
      throw new BackupManagerError("Invalid backup payload");
    }
    if (this._hash(payload.applicationState) !== payload.sha256) {
      throw new BackupManagerError("Backup checksum mismatch");
    }
  }

  _hash(value) {
    return createHash("sha256")
      .update(JSON.stringify(value))
      .digest("hex");
  }

  _backupKey(name) {
    return `backup:${name}`;
  }

  _requireName(name) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new BackupManagerError("Backup name is required");
    }
  }
}
