export class SseHubError extends Error {
  constructor(message) {
    super(message);
    this.name = "SseHubError";
  }
}

export class SseHub {
  constructor() {
    this._subscribers = new Set();
  }

  subscribe(listener) {
    if (typeof listener !== "function") {
      throw new SseHubError("SSE listener must be a function");
    }
    this._subscribers.add(listener);
    return () => this._subscribers.delete(listener);
  }

  publish(event) {
    if (!event || typeof event !== "object") {
      throw new SseHubError("SSE event must be an object");
    }
    const payload = { ...event };
    for (const listener of [...this._subscribers]) {
      listener(payload);
    }
  }

  listenerCount() {
    return this._subscribers.size;
  }

  formatEvent(event) {
    if (!event || typeof event !== "object") {
      throw new SseHubError("SSE event must be an object");
    }
    const name = typeof event.event === "string"
      ? `event: ${event.event}\n`
      : "";
    const id = typeof event.id === "string" ? `id: ${event.id}\n` : "";
    const data = typeof event.data === "string"
      ? event.data
      : JSON.stringify(event.data);
    return `${name}${id}data: ${data}\n\n`;
  }
}
