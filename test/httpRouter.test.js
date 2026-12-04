import test from "node:test";
import assert from "node:assert/strict";
import { HttpRouter, HttpRouterError } from "../src/core/backend/httpRouter.js";

test("HTTP router dispatches registered routes", async () => {
  const router = new HttpRouter();
  router.route("GET", "/health", () => ({ status: "ok" }));
  assert.deepEqual(await router.dispatch("GET", "/health"), { status: "ok" });
});

test("HTTP router rejects unsupported methods and paths", () => {
  const router = new HttpRouter();
  assert.throws(() => router.route("TRACE", "/trace", () => {}), HttpRouterError);
  assert.throws(() => router.route("GET", "health", () => {}), HttpRouterError);
});

test("HTTP router returns explicit missing-route errors", async () => {
  const router = new HttpRouter();
  await assert.rejects(
    () => router.dispatch("GET", "/missing"),
    /Route not found/,
  );
});
