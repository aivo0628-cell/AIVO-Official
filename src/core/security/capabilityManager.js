export class SecurityError extends Error {
  constructor(message) {
    super(message);
    this.name = "SecurityError";
  }
}

export class CapabilityManager {
  constructor({ audit = null } = {}) {
    this._grants = new Map();
    this._audit = audit;
  }

  grant({ principal, capability, reason, expiresAt = null }) {
    this._requireText(principal, "principal");
    this._requireText(capability, "capability");
    this._requireText(reason, "reason");

    if (expiresAt !== null) {
      const expires = new Date(expiresAt);
      if (Number.isNaN(expires.getTime())) {
        throw new SecurityError("expiresAt must be a valid ISO date");
      }
    }

    const key = this._key(principal, capability);
    const grant = { principal, capability, reason, expiresAt, grantedAt: new Date().toISOString() };
    this._grants.set(key, grant);
    this._auditDecision("grant", principal, capability, true, reason);
    return { ...grant };
  }

  revoke({ principal, capability, reason }) {
    this._requireText(principal, "principal");
    this._requireText(capability, "capability");
    this._requireText(reason, "reason");

    const key = this._key(principal, capability);
    this._grants.delete(key);
    this._auditDecision("revoke", principal, capability, true, reason);
  }

  require({ principal, capability, reason = "Capability check" }) {
    this._requireText(principal, "principal");
    this._requireText(capability, "capability");

    const grant = this._grants.get(this._key(principal, capability));
    if (!grant) {
      this._auditDecision("require", principal, capability, false, "No grant");
      throw new SecurityError(`Denied: ${principal} lacks ${capability}`);
    }

    if (grant.expiresAt !== null && new Date(grant.expiresAt).getTime() <= Date.now()) {
      this._grants.delete(this._key(principal, capability));
      this._auditDecision("require", principal, capability, false, "Grant expired");
      throw new SecurityError(`Denied: ${capability} grant expired`);
    }

    this._auditDecision("require", principal, capability, true, reason);
  }

  _auditDecision(action, principal, capability, allowed, reason) {
    if (this._audit) {
      this._audit.record({
        action,
        principal,
        capability,
        allowed,
        reason,
      });
    }
  }

  _key(principal, capability) {
    return `${principal}\u0000${capability}`;
  }

  _requireText(value, field) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new SecurityError(`${field} is required`);
    }
  }
}
