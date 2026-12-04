export class SecretStoreError extends Error {
  constructor(message) {
    super(message);
    this.name = "SecretStoreError";
  }
}

export class EnvironmentSecretProvider {
  constructor({ env = process.env } = {}) {
    this.env = env;
  }

  async get(name) {
    return Object.hasOwn(this.env, name) ? this.env[name] : null;
  }

  async set(name, value) {
    this.env[name] = value;
  }

  async delete(name) {
    return delete this.env[name];
  }
}

export class SecretStore {
  constructor({ provider = new EnvironmentSecretProvider(), providerId = "environment" } = {}) {
    if (!provider || typeof provider.get !== "function") {
      throw new SecretStoreError("A secret provider is required");
    }
    this.provider = provider;
    this.providerId = providerId;
  }

  async get(name) {
    this._requireName(name);
    return this.provider.get(name);
  }

  async set(name, value) {
    this._requireName(name);
    if (typeof value !== "string" || value.length === 0) {
      throw new SecretStoreError("Secret value is required");
    }
    if (typeof this.provider.set !== "function") {
      throw new SecretStoreError("Secret provider does not support writes");
    }
    await this.provider.set(name, value);
  }

  async delete(name) {
    this._requireName(name);
    if (typeof this.provider.delete !== "function") {
      throw new SecretStoreError("Secret provider does not support deletion");
    }
    return this.provider.delete(name);
  }

  _requireName(name) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new SecretStoreError("Secret name is required");
    }
  }
}
