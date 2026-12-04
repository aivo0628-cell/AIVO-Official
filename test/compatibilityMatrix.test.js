import test from "node:test";
import assert from "node:assert/strict";
import {
  CompatibilityMatrix,
  CompatibilityError,
} from "../src/core/platform/compatibilityMatrix.js";

test("compatibility matrix records platform support", () => {
  const matrix = new CompatibilityMatrix();
  matrix.set("windows", "microphone", true);
  matrix.set("linux", "microphone", false);
  assert.equal(matrix.supports("windows", "microphone"), true);
  assert.equal(matrix.supports("linux", "microphone"), false);
});

test("compatibility matrix validates support entries", () => {
  const matrix = new CompatibilityMatrix();
  assert.throws(() => matrix.set("", "microphone", true), CompatibilityError);
  assert.throws(() => matrix.set("windows", "microphone", "yes"), CompatibilityError);
});

test("compatibility matrix exposes platform features", () => {
  const matrix = new CompatibilityMatrix();
  matrix.set("web", "notifications", true);
  assert.deepEqual(matrix.platformFeatures("web"), { notifications: true });
  assert.deepEqual(matrix.platforms(), ["web"]);
});
