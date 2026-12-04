import { spawn } from "node:child_process";

export class LinuxSecretServiceProviderError extends Error {
  constructor(message) {
    super(message);
    this.name = "LinuxSecretServiceProviderError";
  }
}

export class LinuxSecretServiceProvider {
  constructor({ executor = null, platform = process.platform } = {}) {
    this.platform = platform;
    this.executor = executor || this._defaultExecutor.bind(this);
  }

  async get(name) {
    this._requireName(name);
    this._requirePlatform();
    const result = await this.executor(
      "secret-tool",
      ["lookup", "service", "AIVO", "attribute", name],
      null,
    );
    if (result.code !== 0) return null;
    const value = (result.stdout || "").replace(/\r?\n$/, "");
    return value.length > 0 ? value : null;
  }

  async set(name, value) {
    this._requireName(name);
    this._requirePlatform();
    if (typeof value !== "string" || value.length === 0) {
      throw new LinuxSecretServiceProviderError("Secret value is required");
    }
    const result = await this.executor(
      "secret-tool",
      ["store", "--label", `AIVO:${name}`, "service", "AIVO", "attribute", name],
      value,
    );
    if (result.code !== 0) {
      throw new LinuxSecretServiceProviderError("Linux Secret Service write failed");
    }
  }

  async delete(name) {
    this._requireName(name);
    this._requirePlatform();
    const result = await this.executor(
      "secret-tool",
      ["clear", "service", "AIVO", "attribute", name],
      null,
    );
    return result.code === 0;
  }

  async _defaultExecutor(executable, args, input) {
    return new Promise((resolve, reject) => {
      const child = spawn(executable, args, { windowsHide: true });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (chunk) => { stdout += chunk.toString(); });
      child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
      if (input !== null) child.stdin.end(input);
      else child.stdin.end();
      child.on("error", (error) => reject(error));
      child.on("close", (code) => resolve({ code, stdout, stderr }));
    });
  }

  _requirePlatform() {
    if (this.platform !== "linux") {
      throw new LinuxSecretServiceProviderError("Linux Secret Service is only available on Linux");
    }
  }

  _requireName(name) {
    if (typeof name !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(name)) {
      throw new LinuxSecretServiceProviderError("Invalid secret name");
    }
  }
}
