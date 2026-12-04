import test from "node:test";
import assert from "node:assert/strict";
import { PhotoProject, PhotoProjectError } from "../src/core/photo/photoProject.js";

test("photo project stores valid image assets", () => {
  const project = new PhotoProject({ id: "photos", name: "Portraits" });
  project.addAsset({ id: "image-1", source: "portrait.jpg", width: 1200, height: 800 });

  assert.equal(project.getAsset("image-1").source, "portrait.jpg");
  assert.deepEqual(project.assetIds(), ["image-1"]);
});

test("photo project validates asset dimensions", () => {
  const project = new PhotoProject({ id: "photos", name: "Portraits" });
  assert.throws(
    () => project.addAsset({ id: "bad", source: "bad.png", width: 0, height: 800 }),
    PhotoProjectError,
  );
});

test("photo project removes assets", () => {
  const project = new PhotoProject({ id: "photos", name: "Portraits" });
  project.addAsset({ id: "image-1", source: "portrait.jpg", width: 1200, height: 800 });
  assert.equal(project.removeAsset("image-1"), true);
  assert.equal(project.getAsset("image-1"), null);
});
