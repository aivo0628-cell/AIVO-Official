export class RetrievalError extends Error {
  constructor(message) {
    super(message);
    this.name = "RetrievalError";
  }
}

export class RetrievalEngine {
  constructor({ index }) {
    if (!index || typeof index.search !== "function") {
      throw new RetrievalError("A searchable knowledge index is required");
    }
    this.index = index;
  }

  retrieve(query, { limit = 10 } = {}) {
    if (typeof query !== "string" || query.trim().length === 0) {
      throw new RetrievalError("Search query is required");
    }
    if (!Number.isInteger(limit) || limit < 1) {
      throw new RetrievalError("Search limit must be a positive integer");
    }

    const terms = this._terms(query);
    const matches = this.index.search(query, Math.max(limit * 3, 10));
    return matches
      .map((document) => {
        const title = document.title.toLowerCase();
        const content = document.content.toLowerCase();
        let score = 0;
        for (const term of terms) {
          if (title.includes(term)) score += 3;
          if (content.includes(term)) score += 1;
        }
        return {
          id: document.id,
          title: document.title,
          snippet: this._snippet(document.content, terms),
          score,
          metadata: { ...document.metadata },
        };
      })
      .filter((result) => result.score > 0)
      .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id))
      .slice(0, limit);
  }

  _terms(query) {
    return [...new Set(query.toLowerCase().split(/\W+/).filter((term) => term.length > 0))];
  }

  _snippet(content, terms) {
    if (!terms.length) return content.slice(0, 160);
    const lower = content.toLowerCase();
    let position = -1;
    for (const term of terms) {
      const found = lower.indexOf(term);
      if (found >= 0 && (position < 0 || found < position)) position = found;
    }
    if (position < 0) return content.slice(0, 160);

    const start = Math.max(0, position - 50);
    const end = Math.min(content.length, start + 160);
    return `${start > 0 ? "..." : ""}${content.slice(start, end)}${end < content.length ? "..." : ""}`;
  }
}
