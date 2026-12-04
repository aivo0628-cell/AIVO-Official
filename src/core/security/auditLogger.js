export class AuditLogger {
  constructor() {
    this._entries = [];
  }

  record(entry) {
    const safeEntry = Object.fromEntries(
      Object.entries(entry).map(([key, value]) => [key, this._safeValue(value)]),
    );

    const record = {
      id: `audit-${this._entries.length + 1}`,
      timestamp: new Date().toISOString(),
      ...safeEntry,
    };
    this._entries.push(record);
    return { ...record };
  }

  entries() {
    return this._entries.map((entry) => ({ ...entry }));
  }

  _safeValue(value) {
    if (typeof value !== "string") {
      return value;
    }
    return value
      .replace(/(authorization|api[_ -]?key|secret|token)\s*[:=]\s*\S+/gi, "$1=[REDACTED]")
      .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [REDACTED]");
  }
}
