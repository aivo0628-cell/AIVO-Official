import test from "node:test";
import assert from "node:assert/strict";
import {
  Localization,
  LocalizationError,
} from "../src/core/i18n/localization.js";

test("localization translates and interpolates variables", () => {
  const localization = new Localization();
  localization.addLocale("en", { greeting: "Hello, {{name}}" });
  assert.equal(localization.translate("en", "greeting", { name: "AIVO" }), "Hello, AIVO");
});

test("localization falls back to the configured locale", () => {
  const localization = new Localization({ fallbackLocale: "en" });
  localization.addLocale("en", { greeting: "Hello" });
  assert.equal(localization.translate("fr", "greeting"), "Hello");
});

test("localization reports missing translations", () => {
  const localization = new Localization();
  assert.throws(
    () => localization.translate("en", "missing"),
    LocalizationError,
  );
});
