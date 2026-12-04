import test from "node:test";
import assert from "node:assert/strict";
import {
  VideoGenerationService,
  VideoGenerationError,
} from "../src/core/video/videoGeneration.js";

test("video generation rejects missing provider without fake success", async () => {
  const service = new VideoGenerationService();
  await assert.rejects(
    () => service.submit({ prompt: "A clear sky" }),
    /No video provider/,
  );
});

test("video generation accepts only a usable provider result", async () => {
  const service = new VideoGenerationService();
  service.registerProvider({
    id: "test",
    async generate({ prompt }) {
      return { url: `test://generated/${encodeURIComponent(prompt)}` };
    },
  });

  const job = await service.submit({ providerId: "test", prompt: "A clear sky" });
  assert.equal(job.status, "complete");
  assert.match(job.result.url, /^test:/);
});

test("video generation records provider failures", async () => {
  const service = new VideoGenerationService();
  service.registerProvider({
    id: "fail",
    async generate() {
      throw new Error("Provider unavailable");
    },
  });

  await assert.rejects(
    () => service.submit({ providerId: "fail", prompt: "A clear sky" }),
    /Provider unavailable/,
  );
  assert.equal(service.get("video-job-1").status, "failed");
});

test("video generation rejects invalid provider responses", async () => {
  const service = new VideoGenerationService();
  service.registerProvider({
    id: "invalid",
    async generate() {
      return {};
    },
  });

  await assert.rejects(
    () => service.submit({ providerId: "invalid", prompt: "A clear sky" }),
    VideoGenerationError,
  );
});
