import test from "node:test";
import assert from "node:assert/strict";
import {
  AccessibilityChecks,
  AccessibilityError,
} from "../src/core/accessibility/accessibility.js";

test("contrast ratio distinguishes black and white", () => {
  const checks = new AccessibilityChecks();
  assert.ok(checks.contrastRatio("#000000", "#ffffff") >= 21);
  assert.equal(checks.meetsTextContrast("#000000", "#ffffff"), true);
});

test("contrast checker requires normal or large-text threshold", () => {
  const checks = new AccessibilityChecks();
  assert.equal(checks.meetsTextContrast("#777777", "#ffffff"), false);
  assert.equal(
    checks.meetsTextContrast("#777777", "#ffffff", { largeText: true }),
    true,
  );
});

test("label validation identifies unlabeled controls", () => {
  const checks = new AccessibilityChecks();
  const result = checks.validateLabels([
    { id: "save", label: "Save" },
    { id: "icon", "aria-label": "" },
  ]);
  assert.equal(result.valid, false);
  assert.deepEqual(result.unlabeled, ["icon"]);
});

test("contrast checker validates color format", () => {
  const checks = new AccessibilityChecks();
  assert.throws(() => checks.contrastRatio("white", "#000000"), AccessibilityError);
});
