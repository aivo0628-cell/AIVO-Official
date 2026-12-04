export class SettingsError extends Error {
  constructor(message) {
    super(message);
    this.name = "SettingsError";
  }
}

const SECRET_KEY_PATTERN = /(secret|token|password|api[_-]?key|private[_-]?key)/i;

export class SafeSettings {
  constructor({ defaults = {}, env = process.env } = {}) {
    this._defaults = this._copy(defaults);
    this._env = env;
  }

  get(key, fallback = undefined) {
    if (typeof key !== "string" || key.length === 0) {
      throw new SettingsError("Setting key is required");
    }

    if (Object.hasOwn(this._env, key)) {
      return this._env[key];
    }
    if (Object.hasOwn(this._defaults, key)) {
      return this._defaults[key];
    }
    return fallback;
  }

  getRequired(key) {
    const value = this.get(key);
    if (value === undefined || value === null || value === "") {
      throw new SettingsError(`Required setting is unavailable: ${key}`);
    }
    return value;
  }

  getBoolean(key, fallback = false) {
    const value = this.get(key, fallback);
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value !== "string") {
      return fallback;
    }

    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) {
      return true;
    }
    if (["false", "0", "no", "off"].includes(normalized)) {
      return false;
    }
    throw new SettingsError(`Setting ${key} must be a boolean`);
  }

  redacted() {
    const keys = new Set([
      ...Object.keys(this._defaults),
      ...Object.keys(this._env).filter((key) =>
        Object.hasOwn(this._defaults, key) || SECRET_KEY_PATTERN.test(key),
      ),
    ]);

    const result = {};
    for (const key of keys) {
      result[key] = SECRET_KEY_PATTERN.test(key) ? "[REDACTED]" : this.get(key);
    }
    return result;
  }

  _copy(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new SettingsError("Defaults must be a plain object");
    }
    return { ...value };
  }
}
