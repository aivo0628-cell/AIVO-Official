import test from "node:test";
import assert from "node:assert/strict";
import {
  SecretStore,
  EnvironmentSecretProvider,
  SecretStoreError,
} from "../src/core/security/secretStore.js";

test("environment secret provider reads, writes, and deletes secrets", async () => {
  const env = {};
  const store = new SecretStore({
    provider: new EnvironmentSecretProvider({ env }),
  });

  assert.equal(await store.get("AIVO_API_TOKEN"), null);
  await store.set("AIVO_API_TOKEN", "secret-value");
  assert.equal(await store.get("AIVO_API_TOKEN"), "secret-value");
  assert.equal(await store.delete("AIVO_API_TOKEN"), true);
  assert.equal(await store.get("AIVO_API_TOKEN"), null);
});

test("secret store validates names and values", async () => {
  const store = new SecretStore({
    provider: new EnvironmentSecretProvider({ env: {} }),
  });
  await assert.rejects(() => store.set("", "value"), SecretStoreError);
  await assert.rejects(() => store.set("AIVO_API_TOKEN", ""), SecretStoreError);
});

test("secret store rejects providers without read support", () => {
  assert.throws(
    () => new SecretStore({ provider: {} }),
    SecretStoreError,
  );
});
