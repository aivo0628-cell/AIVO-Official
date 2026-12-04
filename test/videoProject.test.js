import test from "node:test";
import assert from "node:assert/strict";
import { VideoProject, VideoProjectError } from "../src/core/video/videoProject.js";

test("video project validates dimensions and frame rate", () => {
  assert.throws(
    () => new VideoProject({ id: "p1", name: "Trailer", fps: 0 }),
    VideoProjectError,
  );
  assert.throws(
    () => new VideoProject({ id: "p1", name: "Trailer", width: 0 }),
    VideoProjectError,
  );
});

test("video project stores typed assets", () => {
  const project = new VideoProject({ id: "p1", name: "Trailer" });
  project.addAsset({ id: "clip-1", type: "video", source: "clip.mp4" });

  assert.equal(project.getAsset("clip-1").source, "clip.mp4");
  assert.deepEqual(project.assetIds(), ["clip-1"]);
});

test("video project rejects unsupported assets", () => {
  const project = new VideoProject({ id: "p1", name: "Trailer" });
  assert.throws(
    () => project.addAsset({ id: "bad", type: "document", source: "bad.txt" }),
    VideoProjectError,
  );
});
