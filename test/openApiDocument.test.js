import test from "node:test";
import assert from "node:assert/strict";
import {
  OpenApiDocument,
  OpenApiDocumentError,
} from "../src/core/backend/openApiDocument.js";

test("OpenAPI document describes health, profiles, and backups", () => {
  const document = new OpenApiDocument({ title: "AIVO", version: "1.0.0" }).document();
  assert.equal(document.openapi, "3.1.0");
  assert.equal(document.paths["/health"].get.responses["200"].description, "Healthy");
  assert.equal(document.components.securitySchemes.bearerAuth.scheme, "bearer");
  assert.ok(document.paths["/profiles/{id}"].get.security);
  assert.ok(document.paths["/backups"].get.security);
});

test("OpenAPI document validates metadata", () => {
  assert.throws(() => new OpenApiDocument({ title: "", version: "1" }), OpenApiDocumentError);
  assert.throws(() => new OpenApiDocument({ title: "AIVO", version: "" }), OpenApiDocumentError);
});
