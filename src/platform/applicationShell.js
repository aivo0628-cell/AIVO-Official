export class PlatformShellError extends Error {
  constructor(message) {
    super(message);
    this.name = "PlatformShellError";
  }
}

export class ApplicationShell {
  constructor({ platform, services = {} } = {}) {
    if (!platform || typeof platform !== "object") {
      throw new PlatformShellError("A platform adapter is required");
    }
    this.platform = platform;
    this.services = services;
    this.state = "created";
  }

  async start() {
    if (this.state !== "created") {
      throw new PlatformShellError(`Cannot start shell from ${this.state}`);
    }
    if (typeof this.platform.start === "function") {
      await this.platform.start(this.services);
    }
    this.state = "running";
    return this.state;
  }

  async stop(reason) {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      throw new PlatformShellError("Stop reason is required");
    }
    if (this.state !== "running") {
      throw new PlatformShellError(`Cannot stop shell from ${this.state}`);
    }
    if (typeof this.platform.stop === "function") {
      await this.platform.stop(reason);
    }
    this.state = "stopped";
    return this.state;
  }

  status() {
    return {
      platform: this.platform.name || "unknown",
      state: this.state,
    };
  }
}
