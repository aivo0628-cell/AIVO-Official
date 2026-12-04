import test from "node:test";
import assert from "node:assert/strict";
import { ExportSpec, ExportSpecError } from "../src/core/video/exportSpec.js";

test("export spec validates supported formats", () => {
  assert.throws(
    () => new ExportSpec({ format: "avi", width: 1920, height: 1080 }),
    ExportSpecError,
  );
  const spec = new ExportSpec({ format: "mp4", width: 1920, height: 1080 });
  assert.equal(spec.format, "mp4");
});

test("export spec validates dimensions, fps, and bitrate", () => {
  assert.throws(
    () => new ExportSpec({ width: 0, height: 1080 }),
    ExportSpecError,
  );
  assert.throws(
    () => new ExportSpec({ width: 1920, height: 1080, fps: 0 }),
    ExportSpecError,
  );
  assert.throws(
    () => new ExportSpec({ width: 1920, height: 1080, bitrateKbps: 0 }),
    ExportSpecError,
  );
});

test("export spec returns an immutable-style snapshot", () => {
  const spec = new ExportSpec({ format: "webm", width: 1280, height: 720, fps: 24 });
  const snapshot = spec.snapshot();
  snapshot.width = 1;
  assert.equal(spec.width, 1280);
});
