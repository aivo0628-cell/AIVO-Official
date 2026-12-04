import test from "node:test";
import assert from "node:assert/strict";
import {
  MacosKeychainProvider,
  MacosKeychainProviderError,
} from "../src/core/security/macosKeychainProvider.js";
import {
  LinuxSecretServiceProvider,
  LinuxSecretServiceProviderError,
} from "../src/core/security/linuxSecretServiceProvider.js";
import { SecretStore } from "../src/core/security/secretStore.js";

test("macOS Keychain provider supports read write and delete", async () => {
  const calls = [];
  const provider = new MacosKeychainProvider({
    platform: "darwin",
    executor: async (executable, args, input) => {
      calls.push({ executable, args, input });
      if (args[0] === "find-generic-password") {
        return { code: 0, stdout: "secret-value\n", stderr: "" };
      }
      return { code: 0, stdout: "", stderr: "" };
    },
  });
  const store = new SecretStore({ provider, providerId: "macos" });
  assert.equal(await store.get("AIVO_API_TOKEN"), "secret-value");
  await store.set("AIVO_API_TOKEN", "secret-value");
  assert.equal(await store.delete("AIVO_API_TOKEN"), true);
  assert.equal(calls[1].input, "secret-value");
  assert.equal(calls[1].args.includes("secret-value"), false);
});

test("Linux Secret Service provider supports read write and delete", async () => {
  const calls = [];
  const provider = new LinuxSecretServiceProvider({
    platform: "linux",
    executor: async (executable, args, input) => {
      calls.push({ executable, args, input });
      if (args[0] === "lookup") {
        return { code: 0, stdout: "secret-value\n", stderr: "" };
      }
      return { code: 0, stdout: "", stderr: "" };
    },
  });
  const store = new SecretStore({ provider, providerId: "linux" });
  assert.equal(await store.get("AIVO_API_TOKEN"), "secret-value");
  await store.set("AIVO_API_TOKEN", "secret-value");
  assert.equal(await store.delete("AIVO_API_TOKEN"), true);
  assert.equal(calls[1].input, "secret-value");
  assert.equal(calls[1].args.includes("secret-value"), false);
});

test("native secret providers enforce platform and safe names", async () => {
  const mac = new MacosKeychainProvider({ platform: "linux" });
  await assert.rejects(() => mac.get("AIVO_API_TOKEN"), MacosKeychainProviderError);
  const linux = new LinuxSecretServiceProvider({ platform: "darwin" });
  await assert.rejects(() => linux.get("AIVO_API_TOKEN"), LinuxSecretServiceProviderError);

  const macValid = new MacosKeychainProvider({
    platform: "darwin",
    executor: async () => ({ code: 0, stdout: "", stderr: "" }),
  });
  await assert.rejects(() => macValid.get("../invalid"), MacosKeychainProviderError);
});
