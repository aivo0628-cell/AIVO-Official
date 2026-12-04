export class PrivacyError extends Error {
  constructor(message) {
    super(message);
    this.name = "PrivacyError";
  }
}

const ALLOWED_CLASSIFICATIONS = new Set([
  "public",
  "internal",
  "confidential",
  "restricted",
]);

export class PrivacyManager {
  constructor() {
    this._records = new Map();
    this._consents = new Map();
  }

  register({ id, classification, purpose, expiresAt = null }) {
    this._requireText(id, "id");
    this._requireText(purpose, "purpose");
    if (!ALLOWED_CLASSIFICATIONS.has(classification)) {
      throw new PrivacyError(`Unknown data classification: ${classification}`);
    }
    if (expiresAt !== null && Number.isNaN(new Date(expiresAt).getTime())) {
      throw new PrivacyError("expiresAt must be a valid ISO date");
    }

    const record = {
      id,
      classification,
      purposes: new Set([purpose]),
      expiresAt,
      createdAt: new Date().toISOString(),
      deleted: false,
    };
    this._records.set(id, record);
    return this._publicRecord(record);
  }

  addPurpose({ id, purpose }) {
    const record = this._requireActiveRecord(id);
    this._requireText(purpose, "purpose");
    record.purposes.add(purpose);
  }

  requirePurpose({ id, purpose }) {
    const record = this._requireActiveRecord(id);
    this._requireText(purpose, "purpose");
    if (!record.purposes.has(purpose)) {
      throw new PrivacyError(`Purpose "${purpose}" is not authorized for data "${id}"`);
    }
  }

  grantConsent({ principal, purpose, reason }) {
    this._requireText(principal, "principal");
    this._requireText(purpose, "purpose");
    this._requireText(reason, "reason");
    this._consents.set(`${principal}\u0000${purpose}`, {
      principal,
      purpose,
      reason,
      grantedAt: new Date().toISOString(),
      revoked: false,
    });
  }

  revokeConsent({ principal, purpose, reason }) {
    this._requireText(principal, "principal");
    this._requireText(purpose, "purpose");
    this._requireText(reason, "reason");
    const consent = this._consents.get(`${principal}\u0000${purpose}`);
    if (consent) {
      consent.revoked = true;
      consent.revokedAt = new Date().toISOString();
      consent.revocationReason = reason;
    }
  }

  requireConsent({ principal, purpose }) {
    this._requireText(principal, "principal");
    this._requireText(purpose, "purpose");
    const consent = this._consents.get(`${principal}\u0000${purpose}`);
    if (!consent || consent.revoked) {
      throw new PrivacyError(`Consent denied for ${principal}: ${purpose}`);
    }
  }

  delete({ id, reason }) {
    const record = this._requireActiveRecord(id);
    this._requireText(reason, "reason");
    record.deleted = true;
    record.deletedAt = new Date().toISOString();
    record.deletionReason = reason;
  }

  purgeExpired(now = new Date()) {
    let purged = 0;
    for (const record of this._records.values()) {
      if (
        !record.deleted &&
        record.expiresAt !== null &&
        new Date(record.expiresAt).getTime() <= now.getTime()
      ) {
        record.deleted = true;
        record.deletedAt = now.toISOString();
        record.deletionReason = "Retention period expired";
        purged += 1;
      }
    }
    return purged;
  }

  status(id) {
    const record = this._records.get(id);
    if (!record) {
      return null;
    }
    return this._publicRecord(record);
  }

  _requireActiveRecord(id) {
    const record = this._records.get(id);
    if (!record) {
      throw new PrivacyError(`Unknown data record: ${id}`);
    }
    if (record.deleted) {
      throw new PrivacyError(`Data record "${id}" has been deleted`);
    }
    if (record.expiresAt !== null && new Date(record.expiresAt).getTime() <= Date.now()) {
      record.deleted = true;
      record.deletedAt = new Date().toISOString();
      record.deletionReason = "Retention period expired";
      throw new PrivacyError(`Data record "${id}" exceeded retention`);
    }
    return record;
  }

  _publicRecord(record) {
    return {
      id: record.id,
      classification: record.classification,
      purposes: [...record.purposes],
      expiresAt: record.expiresAt,
      createdAt: record.createdAt,
      deleted: record.deleted,
    };
  }

  _requireText(value, field) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new PrivacyError(`${field} is required`);
    }
  }
}
