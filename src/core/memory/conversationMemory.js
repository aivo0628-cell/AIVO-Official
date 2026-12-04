export class MemoryError extends Error {
  constructor(message) {
    super(message);
    this.name = "MemoryError";
  }
}

export class ConversationMemory {
  constructor({ limit = 100 } = {}) {
    if (!Number.isInteger(limit) || limit < 1) {
      throw new MemoryError("Memory limit must be a positive integer");
    }
    this.limit = limit;
    this._messages = [];
  }

  append({ role, content, metadata = {} }) {
    if (!["user", "assistant", "system"].includes(role)) {
      throw new MemoryError(`Invalid message role: ${role}`);
    }
    if (typeof content !== "string" || content.length === 0) {
      throw new MemoryError("Message content is required");
    }
    if (metadata === null || typeof metadata !== "object" || Array.isArray(metadata)) {
      throw new MemoryError("Metadata must be an object");
    }

    const message = {
      id: `message-${this._messages.length + 1}`,
      role,
      content,
      metadata: { ...metadata },
      createdAt: new Date().toISOString(),
    };
    this._messages.push(message);
    if (this._messages.length > this.limit) {
      this._messages.shift();
    }
    return { ...message, metadata: { ...message.metadata } };
  }

  list() {
    return this._messages.map((message) => ({
      ...message,
      metadata: { ...message.metadata },
    }));
  }

  search(query) {
    if (typeof query !== "string" || query.trim().length === 0) {
      throw new MemoryError("Search query is required");
    }
    const needle = query.toLowerCase();
    return this.list().filter((message) =>
      message.content.toLowerCase().includes(needle),
    );
  }

  clear(reason) {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      throw new MemoryError("Memory clear reason is required");
    }
    const removed = this._messages.length;
    this._messages = [];
    return removed;
  }
}
