import { randomBytes } from "node:crypto";

export class AuthError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthError";
  }
}

export class SessionManager {
  constructor({ ttlSeconds = 3600 } = {}) {
    if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1) {
      throw new AuthError("Session TTL must be positive");
    }
    this.ttlSeconds = ttlSeconds;
    this._sessions = new Map();
  }

  create({ principal, roles = [] }) {
    if (typeof principal !== "string" || principal.trim().length === 0) {
      throw new AuthError("Principal is required");
    }
    if (!Array.isArray(roles) || roles.some((role) => typeof role !== "string")) {
      throw new AuthError("Roles must be an array of strings");
    }

    const token = randomBytes(32).toString("base64url");
    const now = Date.now();
    this._sessions.set(token, {
      principal,
      roles: [...new Set(roles)],
      createdAt: now,
      expiresAt: now + this.ttlSeconds * 1000,
      revoked: false,
    });
    return token;
  }

  inspect(token) {
    const session = this._sessions.get(token);
    if (!session || session.revoked) {
      return null;
    }
    if (session.expiresAt <= Date.now()) {
      this._sessions.delete(token);
      return null;
    }
    return {
      principal: session.principal,
      roles: [...session.roles],
      expiresAt: new Date(session.expiresAt).toISOString(),
    };
  }

  requireRole(token, role) {
    const session = this.inspect(token);
    if (!session) {
      throw new AuthError("Valid session required");
    }
    if (!session.roles.includes(role)) {
      throw new AuthError(`Role required: ${role}`);
    }
    return session;
  }

  revoke(token) {
    const session = this._sessions.get(token);
    if (!session) {
      throw new AuthError("Session not found");
    }
    session.revoked = true;
  }
}
