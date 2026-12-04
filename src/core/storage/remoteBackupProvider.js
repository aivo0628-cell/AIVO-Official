import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scryptSync,
} from "node:crypto";

export class RemoteBackupProviderError extends Error {
  constructor(message) {
    super(message);
    this.name = "RemoteBackupProviderError";
  }
}

export class RemoteBackupProvider {
  constructor({
    baseUrl,
    secretStore,
    passphraseName = "AIVO_BACKUP_PASSPHRASE",
    authSecretName = null,
    timeoutMs = 5000,
    retries = 2,
    fetchImpl = globalThis.fetch,
  } = {}) {
    if (typeof baseUrl !== "string") {
      throw new RemoteBackupProviderError("Remote backup base URL is required");
    }
    let parsed;
    try {
      parsed = new URL(baseUrl);
    } catch {
      throw new RemoteBackupProviderError("Remote backup base URL is invalid");
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new RemoteBackupProviderError("Remote backup base URL must use HTTP or HTTPS");
    }
    if (!secretStore || typeof secretStore.get !== "function") {
      throw new RemoteBackupProviderError("A secret store is required");
    }
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
      throw new RemoteBackupProviderError("Remote backup timeout must be positive");
    }
    if (!Number.isInteger(retries) || retries < 0) {
      throw new RemoteBackupProviderError("Remote backup retries must be non-negative");
    }
    if (typeof fetchImpl !== "function") {
      throw new RemoteBackupProviderError("A fetch implementation is required");
    }
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.secretStore = secretStore;
    this.passphraseName = passphraseName;
    this.authSecretName = authSecretName;
    this.timeoutMs = timeoutMs;
    this.retries = retries;
    this.fetchImpl = fetchImpl;
  }

  async upload(name, snapshot) {
    this._requireName(name);
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
      throw new RemoteBackupProviderError("Backup snapshot is required");
    }
    const passphrase = await this._passphrase();
    const plaintext = Buffer.from(JSON.stringify(snapshot), "utf8");
    const sha256 = createHash("sha256").update(plaintext).digest("hex");
    const iv = randomBytes(12);
    const key = scryptSync(passphrase, "AIVO-remote-backup-v1", 32);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const payload = {
      version: 1,
      iv: iv.toString("base64"),
      tag: cipher.getAuthTag().toString("base64"),
      ciphertext: ciphertext.toString("base64"),
      sha256,
    };
    await this._request("POST", name, payload);
  }

  async download(name) {
    this._requireName(name);
    const payload = await this._request("GET", name);
    return this._decrypt(payload);
  }

  async delete(name) {
    this._requireName(name);
    await this._request("DELETE", name);
  }

  async _decrypt(payload) {
    if (!payload ||
        payload.version !== 1 ||
        typeof payload.iv !== "string" ||
        typeof payload.tag !== "string" ||
        typeof payload.ciphertext !== "string" ||
        typeof payload.sha256 !== "string") {
      throw new RemoteBackupProviderError("Invalid remote backup payload");
    }
    const passphrase = await this._passphrase();
    const key = scryptSync(passphrase, "AIVO-remote-backup-v1", 32);
    try {
      const decipher = createDecipheriv(
        "aes-256-gcm",
        key,
        Buffer.from(payload.iv, "base64"),
      );
      decipher.setAuthTag(Buffer.from(payload.tag, "base64"));
      const plaintext = Buffer.concat([
        decipher.update(Buffer.from(payload.ciphertext, "base64")),
        decipher.final(),
      ]);
      const sha256 = createHash("sha256").update(plaintext).digest("hex");
      if (sha256 !== payload.sha256) {
        throw new RemoteBackupProviderError("Remote backup checksum mismatch");
      }
      return JSON.parse(plaintext.toString("utf8"));
    } catch (error) {
      if (error instanceof RemoteBackupProviderError) throw error;
      throw new RemoteBackupProviderError("Remote backup authentication failed");
    }
  }

  async _passphrase() {
    const value = await this.secretStore.get(this.passphraseName);
    if (typeof value !== "string" || value.length < 16) {
      throw new RemoteBackupProviderError("Remote backup passphrase is unavailable");
    }
    return value;
  }

  async _authHeaders() {
    const headers = { "Content-Type": "application/json" };
    if (this.authSecretName) {
      const token = await this.secretStore.get(this.authSecretName);
      if (typeof token === "string" && token.length > 0) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    return headers;
  }

  async _request(method, name, body = null) {
    const url = `${this.baseUrl}/backups/${encodeURIComponent(name)}`;
    const headers = await this._authHeaders();
    let lastError;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const response = await this.fetchImpl(url, {
          method,
          headers,
          body: body === null ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
        if (!response || typeof response.ok !== "boolean") {
          throw new RemoteBackupProviderError("Invalid remote backup response");
        }
        if (!response.ok) {
          throw new RemoteBackupProviderError(
            `Remote backup request failed: HTTP ${response.status}`,
          );
        }
        if (method === "GET") {
          return await response.json();
        }
        return true;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < this.retries) {
          await new Promise((resolve) => setTimeout(resolve, 10));
        }
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError;
  }

  _requireName(name) {
    if (typeof name !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) {
      throw new RemoteBackupProviderError("Invalid remote backup name");
    }
  }
}
