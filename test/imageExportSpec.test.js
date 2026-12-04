import test from "node:test";
import assert from "node:assert/strict";
import {
  ImageExportSpec,
  ImageExportSpecError,
} from "../src/core/photo/imageExportSpec.js";

test("image export spec validates supported formats", () => {
  assert.throws(
    () => new ImageExportSpec({ format: "gif", width: 100, height: 100 }),
    ImageExportSpecError,
  );
  assert.equal(new ImageExportSpec({ format: "jpeg", width: 100, height: 100 }).format, "jpeg");
});

test("image export spec validates dimensions and quality", () => {
  assert.throws(() => new ImageExportSpec({ width: 0, height: 100 }), ImageExportSpecError);
  assert.throws(() => new ImageExportSpec({ width: 100, height: 100, quality: 101 }), ImageExportSpecError);
});

test("image export spec snapshot does not mutate instance", () => {
  const spec = new ImageExportSpec({ format: "webp", width: 640, height: 480 });
  const snapshot = spec.snapshot();
  snapshot.width = 1;
  assert.equal(spec.width, 640);
});
