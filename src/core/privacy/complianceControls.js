export class ComplianceError extends Error {
  constructor(message) {
    super(message);
    this.name = "ComplianceError";
  }
}

export class ComplianceControls {
  constructor() {
    this._requests = new Map();
  }

  createRequest({ id, principal, type, reason }) {
    if (typeof id !== "string" || id.trim().length === 0 ||
        typeof principal !== "string" || principal.trim().length === 0 ||
        typeof reason !== "string" || reason.trim().length === 0) {
      throw new ComplianceError("Request id, principal, and reason are required");
    }
    if (!["access", "export", "delete", "restrict"].includes(type)) {
      throw new ComplianceError(`Unsupported privacy request type: ${type}`);
    }
    this._requests.set(id, { id, principal, type, reason, status: "pending" });
  }

  update(id, status) {
    const request = this._requests.get(id);
    if (!request) throw new ComplianceError(`Privacy request not found: ${id}`);
    if (!["pending", "in_progress", "completed", "rejected"].includes(status)) {
      throw new ComplianceError(`Invalid privacy request status: ${status}`);
    }
    request.status = status;
  }

  get(id) {
    const request = this._requests.get(id);
    return request ? { ...request } : null;
  }
}
