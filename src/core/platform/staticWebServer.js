import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

export class StaticWebServerError extends Error {
  constructor(message) {
    super(message);
    this.name = "StaticWebServerError";
  }
}

export class StaticWebServer {
  constructor({ root, host = "127.0.0.1" } = {}) {
    if (typeof root !== "string" || root.trim().length === 0) {
      throw new StaticWebServerError("Static web root is required");
    }
    this.root = path.resolve(root);
    this.host = host;
    this.server = null;
  }

  async start(port = 0) {
    if (!Number.isInteger(port) || port < 0 || port > 65535) {
      throw new StaticWebServerError("Port must be between 0 and 65535");
    }
    if (this.server) throw new StaticWebServerError("Static web server is already running");

    this.server = createServer(async (request, response) => {
      const requestedPath = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`).pathname;
      const relative = requestedPath === "/" ? "index.html" : decodeURIComponent(requestedPath).replace(/^\/+/, "");
      const filePath = path.resolve(this.root, relative);
      if (filePath !== this.root && !filePath.startsWith(`${this.root}${path.sep}`)) {
        response.writeHead(403, { "Content-Type": "text/plain" });
        response.end("Forbidden");
        return;
      }
      try {
        const content = await readFile(filePath);
        response.writeHead(200, {
          "Content-Type": this._contentType(filePath),
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        });
        response.end(content);
      } catch {
        response.writeHead(404, { "Content-Type": "text/plain" });
        response.end("Not found");
      }
    });

    await new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(port, this.host, resolve);
    });
    const address = this.server.address();
    return { host: this.host, port: address.port };
  }

  async stop() {
    if (!this.server) return;
    const server = this.server;
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    this.server = null;
  }

  _contentType(filePath) {
    if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
    if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
    if (filePath.endsWith(".js")) return "text/javascript; charset=utf-8";
    if (filePath.endsWith(".json")) return "application/json";
    return "application/octet-stream";
  }
}
