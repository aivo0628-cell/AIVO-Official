export class PluginError extends Error {
  constructor(message) {
    super(message);
    this.name = "PluginError";
  }
}

export class EventBus {
  constructor() {
    this._handlers = new Map();
  }

  on(topic, handler) {
    this._requireTopic(topic);
    if (typeof handler !== "function") {
      throw new PluginError("Event handler must be a function");
    }
    if (!this._handlers.has(topic)) {
      this._handlers.set(topic, new Set());
    }
    this._handlers.get(topic).add(handler);
    return () => this.off(topic, handler);
  }

  once(topic, handler) {
    const unsubscribe = this.on(topic, async (...args) => {
      unsubscribe();
      await handler(...args);
    });
    return unsubscribe;
  }

  off(topic, handler) {
    this._requireTopic(topic);
    this._handlers.get(topic)?.delete(handler);
  }

  async emit(topic, payload = {}) {
    this._requireTopic(topic);
    const handlers = [...(this._handlers.get(topic) || [])];
    const results = [];
    for (const handler of handlers) {
      results.push(await handler(payload));
    }
    return results;
  }

  _requireTopic(topic) {
    if (typeof topic !== "string" || topic.trim().length === 0) {
      throw new PluginError("Event topic is required");
    }
  }
}

export class PluginRegistry {
  constructor({ eventBus = new EventBus() } = {}) {
    this.eventBus = eventBus;
    this._plugins = new Map();
  }

  register(plugin) {
    if (!plugin || typeof plugin !== "object") {
      throw new PluginError("Plugin definition is required");
    }
    if (typeof plugin.id !== "string" || plugin.id.trim().length === 0) {
      throw new PluginError("Plugin id is required");
    }
    if (this._plugins.has(plugin.id)) {
      throw new PluginError(`Plugin is already registered: ${plugin.id}`);
    }
    this._plugins.set(plugin.id, plugin);
    return plugin;
  }

  unregister(id) {
    if (!this._plugins.delete(id)) {
      throw new PluginError(`Plugin is not registered: ${id}`);
    }
  }

  get(id) {
    return this._plugins.get(id) || null;
  }

  ids() {
    return [...this._plugins.keys()];
  }
}
