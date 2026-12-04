import test from "node:test";
import assert from "node:assert/strict";
import { EnvironmentSecretProvider, SecretStore } from "../src/core/security/secretStore.js";
import {
  RemoteBackupProvider,
  RemoteBackupProviderError,
} from "../src/core/storage/remoteBackupProvider.js";

test("remote backup provider encrypts uploads and authenticates downloads", async () => {
  const env = {};
  const secretStore = new SecretStore({
    provider: new EnvironmentSecretProvider({ env }),
  });
  await secretStore.set("AIVO_BACKUP_PASSPHRASE", "test-passphrase-1234");
  await secretStore.set("AIVO_BACKUP_TOKEN", "bearer-value");

  let uploaded = null;
  const provider = new RemoteBackupProvider({
    baseUrl: "https://backups.example.test",
    secretStore,
    authSecretName: "AIVO_BACKUP_TOKEN",
    retries: 0,
    fetchImpl: async (url, options) => {
      if (options.method === "POST") {
        uploaded = JSON.parse(options.body);
        assert.equal(options.headers.Authorization, "Bearer bearer-value");
        return { ok: true, status: 200 };
      }
      return {
        ok: true,
        status: 200,
        json: async () => uploaded,
      };
    },
  });

  await provider.upload("nightly", { schemaVersion: 1, profiles: [] });
  assert.equal(uploaded.version, 1);
  assert.notEqual(uploaded.ciphertext, "");
  assert.deepEqual(
    await provider.download("nightly"),
    { schemaVersion: 1, profiles: [] },
  );
});

test("remote backup provider rejects missing passphrase", async () => {
  const secretStore = new SecretStore({
    provider: new EnvironmentSecretProvider({ env: {} }),
  });
  const provider = new RemoteBackupProvider({
    baseUrl: "https://backups.example.test",
    secretStore,
  });
  await assert.rejects(
    () => provider.upload("nightly", {}),
    /passphrase is unavailable/,
  );
});

test("remote backup provider detects invalid and tampered payloads", async () => {
  const secretStore = new SecretStore({
    provider: new EnvironmentSecretProvider({
      env: { AIVO_BACKUP_PASSPHRASE: "test-passphrase-1234" },
    }),
  });
  const provider = new RemoteBackupProvider({
    baseUrl: "https://backups.example.test",
    secretStore,
    retries: 0,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ version: 1, iv: "bad", tag: "bad", ciphertext: "bad", sha256: "bad" }),
    }),
  });

  await assert.rejects(
    () => provider.download("nightly"),
    RemoteBackupProviderError,
  );
});
