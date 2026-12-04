export class HttpRouterError extends Error {
  constructor(message) {
    super(message);
    this.name = "HttpRouterError";
  }
}

export class HttpRouter {
  constructor() {
    this._routes = new Map();
  }

  route(method, path, handler) {
    if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      throw new HttpRouterError(`Unsupported HTTP method: ${method}`);
    }
    if (typeof path !== "string" || !path.startsWith("/")) {
      throw new HttpRouterError("Route path must start with /");
    }
    if (typeof handler !== "function") {
      throw new HttpRouterError("Route handler must be a function");
    }
    this._routes.set(`${method} ${path}`, handler);
  }

  async dispatch(method, path, request = {}) {
    if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      throw new HttpRouterError(`Unsupported HTTP method: ${method}`);
    }
    const handler = this._routes.get(`${method} ${path}`);
    if (!handler) throw new HttpRouterError(`Route not found: ${method} ${path}`);
    return handler(request);
  }

  routes() {
    return [...this._routes.keys()];
  }
}
