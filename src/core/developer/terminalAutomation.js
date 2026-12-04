import { spawn } from "node:child_process";

export class TerminalAutomationError extends Error {
  constructor(message) {
    super(message);
    this.name = "TerminalAutomationError";
  }
}

export class TerminalAutomation {
  constructor({ allowedExecutables = [] } = {}) {
    this.allowed = new Set(allowedExecutables);
  }

  async run({ executable, args = [], timeoutMs = 30000 }) {
    if (!this.allowed.has(executable)) {
      throw new TerminalAutomationError(`Executable is not allowlisted: ${executable}`);
    }
    if (!Array.isArray(args) || args.some((arg) => typeof arg !== "string")) {
      throw new TerminalAutomationError("Arguments must be an array of strings");
    }
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
      throw new TerminalAutomationError("Timeout must be positive");
    }

    return new Promise((resolve, reject) => {
      const child = spawn(executable, args, { shell: false, windowsHide: true });
      let stdout = "";
      let stderr = "";
      const timer = setTimeout(() => {
        child.kill();
        reject(new TerminalAutomationError("Terminal task timed out"));
      }, timeoutMs);

      child.stdout.on("data", (chunk) => { stdout += chunk.toString(); });
      child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
      child.on("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
      child.on("close", (code, signal) => {
        clearTimeout(timer);
        resolve({ code, signal, stdout, stderr });
      });
    });
  }
}
