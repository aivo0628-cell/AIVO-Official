import test from "node:test";
import assert from "node:assert/strict";
import {
  ImageGenerationService,
  ImageGenerationError,
} from "../src/core/photo/imageGeneration.js";

test("image generation rejects missing provider without fake success", async () => {
  const service = new ImageGenerationService();
  await assert.rejects(
    () => service.generate({ prompt: "A red chair" }),
    /No image provider/,
  );
});

test("image generation accepts only usable provider results", async () => {
  const service = new ImageGenerationService();
  service.registerProvider({
    id: "test",
    async generate({ prompt }) {
      return { url: `test://image/${encodeURIComponent(prompt)}` };
    },
  });
  const result = await service.generate({ providerId: "test", prompt: "A red chair" });
  assert.equal(result.providerId, "test");
  assert.match(result.result.url, /^test:/);
});

test("image generation rejects invalid provider responses", async () => {
  const service = new ImageGenerationService();
  service.registerProvider({ id: "invalid", async generate() { return {}; } });
  await assert.rejects(
    () => service.generate({ providerId: "invalid", prompt: "A chair" }),
    ImageGenerationError,
  );
});
