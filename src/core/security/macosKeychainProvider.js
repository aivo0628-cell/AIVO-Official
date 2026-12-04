import { spawn } from "node:child_process";

export class MacosKeychainProviderError extends Error {
  constructor(message) {
    super(message);
    this.name = "MacosKeychainProviderError";
  }
}

export class MacosKeychainProvider {
  constructor({ executor = null, platform = process.platform } = {}) {
    this.platform = platform;
    this.executor = executor || this._defaultExecutor.bind(this);
  }

  async get(name) {
    this._requireName(name);
    this._requirePlatform();
    const result = await this.executor(
      "/usr/bin/security",
      ["find-generic-password", "-w", "-s", "AIVO", "-a", name],
      null,
    );
    if (result.code !== 0) {
      if ((result.stderr || "").includes("could not be found")) return null;
      throw new MacosKeychainProviderError("macOS Keychain read failed");
    }
    return (result.stdout || "").replace(/\r?\n$/, "");
  }

  async set(name, value) {
    this._requireName(name);
    this._requirePlatform();
    if (typeof value !== "string" || value.length === 0) {
      throw new MacosKeychainProviderError("Secret value is required");
    }
    const result = await this.executor(
      "/usr/bin/security",
      ["add-generic-password", "-U", "-s", "AIVO", "-a", name, "-w"],
      value,
    );
    if (result.code !== 0) {
      throw new MacosKeychainProviderError("macOS Keychain write failed");
    }
  }

  async delete(name) {
    this._requireName(name);
    this._requirePlatform();
    const result = await this.executor(
      "/usr/bin/security",
      ["delete-generic-password", "-s", "AIVO", "-a", name],
      null,
    );
    if (result.code !== 0) {
      if ((result.stderr || "").includes("could not be found")) return false;
      throw new MacosKeychainProviderError("macOS Keychain deletion failed");
    }
    return true;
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
    if (this.platform !== "darwin") {
      throw new MacosKeychainProviderError("macOS Keychain is only available on macOS");
    }
  }

  _requireName(name) {
    if (typeof name !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(name)) {
      throw new MacosKeychainProviderError("Invalid secret name");
    }
  }
}
