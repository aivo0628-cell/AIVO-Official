export class HealthError extends Error {
  constructor(message) {
    super(message);
    this.name = "HealthError";
  }
}

export class HealthRegistry {
  constructor() {
    this._checks = new Map();
  }

  register(name, check) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new HealthError("Health check name is required");
    }
    if (typeof check !== "function") {
      throw new HealthError("Health check must be a function");
    }
    if (this._checks.has(name)) {
      throw new HealthError(`Health check already registered: ${name}`);
    }
    this._checks.set(name, check);
  }

  async run() {
    const report = {};
    for (const [name, check] of this._checks) {
      try {
        await check();
        report[name] = "healthy";
      } catch (error) {
        report[name] = {
          status: "unhealthy",
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
    return report;
  }

  names() {
    return [...this._checks.keys()];
  }
}
