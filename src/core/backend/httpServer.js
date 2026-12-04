import { createServer } from "node:http";

export class HttpServerError extends Error {
  constructor(message) {
    super(message);
    this.name = "HttpServerError";
  }
}

export class HttpServer {
  constructor({ router, host = "127.0.0.1", maxBodyBytes = 1024 * 1024 } = {}) {
    if (!router || typeof router.dispatch !== "function") {
      throw new HttpServerError("An HTTP router is required");
    }
    if (!Number.isInteger(maxBodyBytes) || maxBodyBytes < 1) {
      throw new HttpServerError("Max body size must be positive");
    }
    this.router = router;
    this.host = host;
    this.maxBodyBytes = maxBodyBytes;
    this.server = null;
  }

  async start(port = 0) {
    if (!Number.isInteger(port) || port < 0 || port > 65535) {
      throw new HttpServerError("Port must be between 0 and 65535");
    }
    if (this.server) throw new HttpServerError("HTTP server is already running");

    this.server = createServer(async (request, response) => {
      try {
        const body = await this._readBody(request);
        const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
        const result = await this.router.dispatch(
          (request.method || "GET").toUpperCase(),
          url.pathname,
          { body, query: Object.fromEntries(url.searchParams), headers: request.headers },
        );
        this._send(response, 200, result);
      } catch (error) {
        if (error && error.message && error.message.startsWith("Route not found")) {
          this._send(response, 404, { error: error.message });
        } else if (error && error.message === "Request body too large") {
          this._send(response, 413, { error: error.message });
        } else if (error && error instanceof SyntaxError) {
          this._send(response, 400, { error: "Invalid JSON body" });
        } else {
          this._send(response, 500, {
            error: error instanceof Error ? error.message : "Internal server error",
          });
        }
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

  address() {
    return this.server ? this.server.address() : null;
  }

  async _readBody(request) {
    if (!["POST", "PUT", "PATCH"].includes(request.method)) return null;
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > this.maxBodyBytes) throw new HttpServerError("Request body too large");
      chunks.push(chunk);
    }
    const text = Buffer.concat(chunks).toString("utf8");
    if (!text) return null;
    return JSON.parse(text);
  }

  _send(response, status, payload) {
    const body = JSON.stringify(payload);
    response.writeHead(status, {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(body),
    });
    response.end(body);
  }
}
