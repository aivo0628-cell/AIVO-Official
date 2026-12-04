export class ToolRegistryError extends Error {
  constructor(message) {
    super(message);
    this.name = "ToolRegistryError";
  }
}

export class ToolRegistry {
  constructor({ capabilityManager = null } = {}) {
    this.capabilities = capabilityManager;
    this._tools = new Map();
  }

  register(tool) {
    if (!tool || typeof tool !== "object") {
      throw new ToolRegistryError("Tool definition is required");
    }
    if (typeof tool.id !== "string" || tool.id.trim().length === 0) {
      throw new ToolRegistryError("Tool id is required");
    }
    if (typeof tool.invoke !== "function") {
      throw new ToolRegistryError("Tool must implement invoke()");
    }
    if (this._tools.has(tool.id)) {
      throw new ToolRegistryError(`Tool already registered: ${tool.id}`);
    }
    this._tools.set(tool.id, tool);
  }

  async invoke({ id, input, principal = "local-user" }) {
    const tool = this._tools.get(id);
    if (!tool) {
      throw new ToolRegistryError(`Tool not found: ${id}`);
    }
    if (tool.requiredCapability) {
      if (!this.capabilities) {
        throw new ToolRegistryError("Tool capability requires a capability manager");
      }
      this.capabilities.require({
        principal,
        capability: tool.requiredCapability,
        reason: `Tool ${id} invocation`,
      });
    }
    return tool.invoke(input, { principal });
  }

  ids() {
    return [...this._tools.keys()];
  }
}
