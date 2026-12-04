export class KnowledgeError extends Error {
  constructor(message) {
    super(message);
    this.name = "KnowledgeError";
  }
}

export class KnowledgeIndex {
  constructor() {
    this._documents = new Map();
  }

  add({ id, title, content, metadata = {} }) {
    this._requireText(id, "id");
    this._requireText(title, "title");
    this._requireText(content, "content");
    if (metadata === null || typeof metadata !== "object" || Array.isArray(metadata)) {
      throw new KnowledgeError("Metadata must be an object");
    }
    this._documents.set(id, {
      id,
      title,
      content,
      metadata: { ...metadata },
      indexedAt: new Date().toISOString(),
    });
  }

  get(id) {
    const document = this._documents.get(id);
    return document
      ? { ...document, metadata: { ...document.metadata } }
      : null;
  }

  search(query, limit = 10) {
    this._requireText(query, "query");
    if (!Number.isInteger(limit) || limit < 1) {
      throw new KnowledgeError("Search limit must be a positive integer");
    }
    const needle = query.toLowerCase();
    return [...this._documents.values()]
      .filter((document) =>
        `${document.title}\n${document.content}`.toLowerCase().includes(needle),
      )
      .slice(0, limit)
      .map((document) => ({ ...document, metadata: { ...document.metadata } }));
  }

  delete(id) {
    this._requireText(id, "id");
    return this._documents.delete(id);
  }

  count() {
    return this._documents.size;
  }

  _requireText(value, field) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new KnowledgeError(`${field} is required`);
    }
  }
}
