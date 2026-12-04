import test from "node:test";
import assert from "node:assert/strict";
import { Timeline, TimelineError } from "../src/core/video/timeline.js";

test("timeline adds clips and calculates duration", () => {
  const timeline = new Timeline();
  timeline.addTrack("video");
  timeline.addClip({ trackId: "video", id: "clip-1", assetId: "asset-1", start: 0, duration: 5 });

  assert.equal(timeline.duration, 5);
  assert.equal(timeline.track("video")[0].assetId, "asset-1");
});

test("timeline rejects overlapping clips", () => {
  const timeline = new Timeline();
  timeline.addTrack("video");
  timeline.addClip({ trackId: "video", id: "a", assetId: "asset-a", start: 0, duration: 5 });
  assert.throws(
    () => timeline.addClip({ trackId: "video", id: "b", assetId: "asset-b", start: 4, duration: 2 }),
    TimelineError,
  );
});

test("timeline trims and removes clips", () => {
  const timeline = new Timeline();
  timeline.addTrack("video");
  timeline.addClip({ trackId: "video", id: "a", assetId: "asset-a", start: 0, duration: 5 });
  assert.equal(timeline.trim("a", 3).duration, 3);
  assert.equal(timeline.remove("a"), true);
  assert.equal(timeline.track("video").length, 0);
});
