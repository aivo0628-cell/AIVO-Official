import test from "node:test";
import assert from "node:assert/strict";
import { ApiSchema, ApiSchemaError } from "../src/core/backend/apiSchema.js";

test("API schema validates required fields and types", () => {
  const schema = new ApiSchema({
    name: { type: "string", required: true },
    count: { type: "number", required: true },
  });
  assert.equal(schema.validate({ name: "AIVO", count: 1 }), true);
  assert.throws(() => schema.validate({ name: "AIVO" }), /count is required/);
  assert.throws(() => schema.validate({ name: 3, count: 1 }), /name must be a string/);
});

test("API schema validates arrays and objects", () => {
  const schema = new ApiSchema({
    tags: { type: "array", required: true },
    options: { type: "object", required: false },
  });
  assert.throws(() => schema.validate({ tags: "tag" }), /tags must be an array/);
  assert.throws(() => schema.validate({ tags: [], options: [] }), /options must be an object/);
});
