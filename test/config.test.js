import test from "node:test";
import assert from "node:assert/strict";
import { SafeSettings, SettingsError } from "../src/core/config/safeSettings.js";

test("defaults are used when environment is not set", () => {
  const settings = new SafeSettings({
    defaults: { AIVO_MODE: "local" },
    env: {},
  });
  assert.equal(settings.get("AIVO_MODE"), "local");
});

test("environment overrides defaults", () => {
  const settings = new SafeSettings({
    defaults: { AIVO_MODE: "local" },
    env: { AIVO_MODE: "privacy" },
  });
  assert.equal(settings.get("AIVO_MODE"), "privacy");
});

test("required setting fails explicitly", () => {
  const settings = new SafeSettings({ env: {} });
  assert.throws(() => settings.getRequired("AIVO_API_URL"), SettingsError);
});

test("boolean settings accept common explicit values", () => {
  const settings = new SafeSettings({
    env: { VOICE_ENABLED: "yes", ANALYTICS_ENABLED: "off" },
  });
  assert.equal(settings.getBoolean("VOICE_ENABLED"), true);
  assert.equal(settings.getBoolean("ANALYTICS_ENABLED"), false);
});

test("secret values are redacted from snapshots", () => {
  const settings = new SafeSettings({
    defaults: { AIVO_MODE: "local" },
    env: { AIVO_API_TOKEN: "very-secret-value" },
  });
  const redacted = settings.redacted();

  assert.equal(redacted.AIVO_MODE, "local");
  assert.equal(redacted.AIVO_API_TOKEN, "[REDACTED]");
  assert.doesNotMatch(JSON.stringify(redacted), /very-secret-value/);
});
