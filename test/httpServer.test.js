import test from "node:test";
import assert from "node:assert/strict";
import { HttpRouter } from "../src/core/backend/httpRouter.js";
import { HttpServer, HttpServerError } from "../src/core/backend/httpServer.js";

test("HTTP server starts, serves JSON, and stops", async () => {
  const router = new HttpRouter();
  router.route("GET", "/health", () => ({ status: "ok" }));
  const server = new HttpServer({ router });
  const address = await server.start(0);

  try {
    const response = await fetch(`http://${address.host}:${address.port}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  } finally {
    await server.stop();
  }
  assert.equal(server.address(), null);
});

test("HTTP server returns JSON 404 for missing routes", async () => {
  const router = new HttpRouter();
  const server = new HttpServer({ router });
  const address = await server.start(0);

  try {
    const response = await fetch(`http://${address.host}:${address.port}/missing`);
    assert.equal(response.status, 404);
    assert.match((await response.json()).error, /Route not found/);
  } finally {
    await server.stop();
  }
});

test("HTTP server parses JSON POST bodies", async () => {
  const router = new HttpRouter();
  router.route("POST", "/echo", ({ body }) => body);
  const server = new HttpServer({ router });
  const address = await server.start(0);

  try {
    const response = await fetch(`http://${address.host}:${address.port}/echo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "AIVO" }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { name: "AIVO" });
  } finally {
    await server.stop();
  }
});

test("HTTP server rejects invalid ports and missing routers", async () => {
  assert.throws(() => new HttpServer(), HttpServerError);
  const router = new HttpRouter();
  await assert.rejects(
    () => new HttpServer({ router }).start(-1),
    HttpServerError,
  );
});
