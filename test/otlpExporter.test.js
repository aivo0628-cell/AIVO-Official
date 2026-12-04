import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import {
  OtlpExporter,
  OtlpExporterError,
} from "../src/core/observability/otlpExporter.js";

test("OTLP exporter encodes counters gauges and spans", () => {
  const exporter = new OtlpExporter({
    endpoint: "https://collector.example.test/v1/metrics",
  });
  const payload = exporter.encode({
    counters: { requests: 3 },
    gauges: { queue: 2 },
    spans: [{ name: "workflow", startedAt: "2026-01-01", endedAt: "2026-01-02" }],
  });

  assert.equal(payload.resourceMetrics[0].scopeMetrics[0].metrics[0].name, "requests");
  assert.equal(payload.resourceSpans[0].scopeSpans[0].spans[0].name, "workflow");
});

test("OTLP exporter sends JSON over HTTP", async () => {
  let request;
  const exporter = new OtlpExporter({
    endpoint: "https://collector.example.test/v1/metrics",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return { ok: true, status: 200 };
    },
  });
  const payload = await exporter.export({
    counters: {},
    gauges: {},
    spans: [],
  });

  assert.equal(request.url, "https://collector.example.test/v1/metrics");
  assert.equal(request.options.method, "POST");
  assert.equal(request.options.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(request.options.body), payload);
});

test("OTLP exporter rejects invalid endpoint and HTTP failure", async () => {
  assert.throws(
    () => new OtlpExporter({ endpoint: "ftp://collector.example.test" }),
    OtlpExporterError,
  );
  const exporter = new OtlpExporter({
    endpoint: "https://collector.example.test/v1/metrics",
    fetchImpl: async () => ({ ok: false, status: 503 }),
  });
  await assert.rejects(
    () =>
      exporter.export({
        counters: {},
        gauges: {},
        spans: [],
      }),
    /503/,
  );
});

test("OTLP exporter delivers to a real local HTTP collector", async () => {
  let received = null;
  const collector = createServer((request, response) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      received = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end("{}");
    });
  });
  await new Promise((resolve) => collector.listen(0, "127.0.0.1", resolve));

  try {
    const address = collector.address();
    const exporter = new OtlpExporter({
      endpoint: `http://127.0.0.1:${address.port}/v1/metrics`,
      retries: 0,
    });
    await exporter.export({
      counters: { requests: 1 },
      gauges: { queue: 0 },
      spans: [],
    });
    assert.equal(received.resourceMetrics[0].scopeMetrics[0].metrics[0].name, "requests");
  } finally {
    await new Promise((resolve) => collector.close(resolve));
  }
});
