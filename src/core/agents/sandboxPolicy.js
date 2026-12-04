export class SandboxError extends Error {
  constructor(message) {
    super(message);
    this.name = "SandboxError";
  }
}

export class SandboxPolicy {
  constructor({ allowedCapabilities = [], deniedCapabilities = [] } = {}) {
    if (!Array.isArray(allowedCapabilities) || !Array.isArray(deniedCapabilities)) {
      throw new SandboxError("Sandbox capability lists are required");
    }
    this.allowed = new Set(allowedCapabilities);
    this.denied = new Set(deniedCapabilities);
  }

  assertAllowed(capability) {
    if (typeof capability !== "string" || capability.trim().length === 0) {
      throw new SandboxError("Capability is required");
    }
    if (this.denied.has(capability) || !this.allowed.has(capability)) {
      throw new SandboxError(`Sandbox denied capability: ${capability}`);
    }
  }

  async execute(capability, operation) {
    this.assertAllowed(capability);
    if (typeof operation !== "function") {
      throw new SandboxError("Sandbox operation must be a function");
    }
    return operation();
  }

  snapshot() {
    return {
      allowed: [...this.allowed],
      denied: [...this.denied],
    };
  }
}
