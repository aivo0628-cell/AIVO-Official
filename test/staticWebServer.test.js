import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { StaticWebServer } from "../src/core/platform/staticWebServer.js";

test("static web server serves the index and content types", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-web-"));
  try {
    writeFileSync(path.join(directory, "index.html"), "<h1>AIVO</h1>");
    writeFileSync(path.join(directory, "styles.css"), "body{}");
    const server = new StaticWebServer({ root: directory });
    const address = await server.start(0);
    try {
      const html = await fetch(`http://${address.host}:${address.port}/`);
      assert.equal(html.status, 200);
      assert.match(html.headers.get("content-type"), /text\/html/);
      assert.match(await html.text(), /AIVO/);

      const css = await fetch(`http://${address.host}:${address.port}/styles.css`);
      assert.equal(css.status, 200);
      assert.match(css.headers.get("content-type"), /text\/css/);
    } finally {
      await server.stop();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("static web server returns 404 for missing files", async () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-web-"));
  try {
    writeFileSync(path.join(directory, "index.html"), "<h1>AIVO</h1>");
    const server = new StaticWebServer({ root: directory });
    const address = await server.start(0);
    try {
      const response = await fetch(`http://${address.host}:${address.port}/missing.js`);
      assert.equal(response.status, 404);
    } finally {
      await server.stop();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
