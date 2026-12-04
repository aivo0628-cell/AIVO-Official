import test from "node:test";
import assert from "node:assert/strict";
import {
  WindowsCredentialProvider,
  WindowsCredentialProviderError,
} from "../src/core/security/windowsCredentialProvider.js";
import { SecretStore } from "../src/core/security/secretStore.js";

test("Windows credential provider reads stored credentials", async () => {
  const provider = new WindowsCredentialProvider({
    platform: "win32",
    executor: async (_executable, _args, env) => JSON.stringify({
      ok: true,
      found: true,
      value: "credential-value",
    }),
  });
  const store = new SecretStore({ provider, providerId: "windows" });
  assert.equal(await store.get("AIVO_API_TOKEN"), "credential-value");
});

test("Windows credential provider keeps secret values out of process arguments", async () => {
  let captured = null;
  const provider = new WindowsCredentialProvider({
    platform: "win32",
    executor: async (executable, args, env) => {
      captured = { executable, args, env };
      return JSON.stringify({ ok: true });
    },
  });

  await provider.set("AIVO_API_TOKEN", "secret-value");
  assert.equal(captured.args.join(" ").includes("secret-value"), false);
  assert.equal(captured.env.AIVO_CRED_VALUE, "secret-value");
  assert.doesNotMatch(captured.args.join(" "), /secret-value/);
});

test("Windows credential provider validates names and platform", async () => {
  const provider = new WindowsCredentialProvider({ platform: "linux" });
  await assert.rejects(
    () => provider.get("AIVO_API_TOKEN"),
    WindowsCredentialProviderError,
  );

  const windows = new WindowsCredentialProvider({
    platform: "win32",
    executor: async () => JSON.stringify({ ok: true }),
  });
  await assert.rejects(
    () => windows.get("../invalid"),
    WindowsCredentialProviderError,
  );
});

test("Windows credential provider can read the real missing-credential state on Windows", {
  skip: process.platform !== "win32",
}, async () => {
  const provider = new WindowsCredentialProvider();
  const value = await provider.get("AIVO_TEST_NON_EXISTENT_CREDENTIAL");
  assert.equal(value, null);
});
