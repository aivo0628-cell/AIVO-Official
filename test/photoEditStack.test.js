import test from "node:test";
import assert from "node:assert/strict";
import { PhotoEditStack, PhotoEditError } from "../src/core/photo/photoEditStack.js";

test("photo edit stack applies valid adjustments", () => {
  const edits = new PhotoEditStack();
  edits.apply({ type: "brightness", value: 25 });
  edits.apply({ type: "rotate", degrees: 90 });
  assert.deepEqual(edits.list().map((edit) => edit.type), ["brightness", "rotate"]);
});

test("photo edit stack validates adjustment ranges", () => {
  const edits = new PhotoEditStack();
  assert.throws(() => edits.apply({ type: "brightness", value: 101 }), PhotoEditError);
  assert.throws(() => edits.apply({ type: "rotate", degrees: 45 }), PhotoEditError);
});

test("photo edit stack supports undo and redo", () => {
  const edits = new PhotoEditStack();
  edits.apply({ type: "contrast", value: 10 });
  assert.equal(edits.undo().type, "contrast");
  assert.equal(edits.redo().type, "contrast");
  assert.equal(edits.undo().type, "contrast");
});
