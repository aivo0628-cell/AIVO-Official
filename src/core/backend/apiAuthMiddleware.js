export class ApiAuthError extends Error {
  constructor(message) {
    super(message);
    this.name = "ApiAuthError";
  }
}

export class ApiAuthMiddleware {
  constructor({ sessionManager }) {
    if (!sessionManager || typeof sessionManager.inspect !== "function") {
      throw new ApiAuthError("A session manager is required");
    }
    this.sessions = sessionManager;
  }

  authenticate(request, requiredRole = null) {
    if (!request || request.headers === undefined) {
      throw new ApiAuthError("Unauthorized");
    }
    const authorization =
      request.headers.authorization ||
      request.headers.Authorization ||
      "";
    if (typeof authorization !== "string" ||
        !authorization.toLowerCase().startsWith("bearer ")) {
      throw new ApiAuthError("Unauthorized");
    }
    const token = authorization.slice(7).trim();
    if (!token) throw new ApiAuthError("Unauthorized");

    const session = this.sessions.inspect(token);
    if (!session) throw new ApiAuthError("Unauthorized");
    if (requiredRole && !session.roles.includes(requiredRole)) {
      throw new ApiAuthError(`Forbidden: role required: ${requiredRole}`);
    }
    return session;
  }
}
