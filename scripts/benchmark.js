import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { KnowledgeIndex } from "../src/core/knowledge/knowledgeIndex.js";
import { BenchmarkRunner } from "../src/core/performance/benchmarkRunner.js";
import { HttpRouter } from "../src/core/backend/httpRouter.js";
import { HttpServer } from "../src/core/backend/httpServer.js";

const runner = new BenchmarkRunner();

const index = new KnowledgeIndex();
const indexBenchmark = await runner.measure("knowledge-index-1000", () => {
  for (let i = 0; i < 1000; i++) {
    index.add({
      id: `doc-${i}`,
      title: `Document ${i}`,
      content: "AIVO benchmark local retrieval",
    });
  }
  return index.search("retrieval", 100).length;
});

const router = new HttpRouter();
router.route("GET", "/health", () => ({ status: "ok" }));
const server = new HttpServer({ router });
const address = await server.start(0);

const httpBenchmark = await runner.measure("http-health-100", async () => {
  let responses = 0;
  for (let i = 0; i < 100; i++) {
    const response = await fetch(`http://${address.host}:${address.port}/health`);
    if (response.status === 200) responses++;
  }
  return responses;
});
await server.stop();

const report = {
  generatedAt: new Date().toISOString(),
  benchmarks: [indexBenchmark, httpBenchmark],
};
await mkdir(path.join(process.cwd(), "dist"), { recursive: true });
await writeFile(
  path.join(process.cwd(), "dist", "benchmark.json"),
  JSON.stringify(report, null, 2) + "\n",
);
process.stdout.write(JSON.stringify(report) + "\n");
