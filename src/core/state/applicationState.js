export class ApplicationStateError extends Error {
  constructor(message) {
    super(message);
    this.name = "ApplicationStateError";
  }
}

export class ApplicationState {
  constructor({ profileManager, memory, stateStore }) {
    if (!profileManager || typeof profileManager.list !== "function") {
      throw new ApplicationStateError("A profile manager is required");
    }
    if (!memory || typeof memory.list !== "function") {
      throw new ApplicationStateError("Conversation memory is required");
    }
    if (!stateStore || typeof stateStore.set !== "function") {
      throw new ApplicationStateError("A persistent state store is required");
    }
    this.profiles = profileManager;
    this.memory = memory;
    this.store = stateStore;
  }

  snapshot() {
    return {
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      profiles: this.profiles.list(),
      memory: this.memory.list(),
    };
  }

  save() {
    const snapshot = this.snapshot();
    this.store.set("application-state", snapshot);
    return snapshot;
  }

  load() {
    const snapshot = this.store.get("application-state");
    if (snapshot === null) return false;
    this._validate(snapshot);
    this.profiles.replaceAll(snapshot.profiles);
    this.memory.clear("Process restart state recovery");
    for (const message of snapshot.memory) {
      this.memory.append({
        role: message.role,
        content: message.content,
        metadata: message.metadata || {},
      });
    }
    return true;
  }

  update(mutator) {
    if (typeof mutator !== "function") {
      throw new ApplicationStateError("State mutator is required");
    }
    const snapshot = this.snapshot();
    mutator(snapshot);
    this._validate(snapshot);

    this.profiles.replaceAll(snapshot.profiles);
    this.memory.clear("Application state update");
    for (const message of snapshot.memory) {
      this.memory.append({
        role: message.role,
        content: message.content,
        metadata: message.metadata || {},
      });
    }
    return this.save();
  }

  _validate(snapshot) {
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
      throw new ApplicationStateError("Invalid application state");
    }
    if (snapshot.schemaVersion !== 1) {
      throw new ApplicationStateError(
        `Unsupported application state schema version: ${snapshot.schemaVersion}`,
      );
    }
    if (!Array.isArray(snapshot.profiles) || !Array.isArray(snapshot.memory)) {
      throw new ApplicationStateError("Invalid application state collections");
    }
  }
}
