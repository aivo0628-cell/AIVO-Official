import test from "node:test";
import assert from "node:assert/strict";
import { createAivoBaseline } from "../src/app/aivo.js";
import {
  MicrophoneActivationController,
  MicrophoneActivationError,
} from "../src/core/microphoneActivation.js";

test("baseline uses a microphone that is off", () => {
  const aivo = createAivoBaseline();
  assert.equal(aivo.name, "AIVO");
  assert.equal(aivo.microphone.isActive(), false);
});

test("capture is rejected before explicit activation", () => {
  const microphone = new MicrophoneActivationController();
  assert.throws(
    () => microphone.assertCanCapture(),
    MicrophoneActivationError,
  );
});

test("capture requires activation with a reason", () => {
  const microphone = new MicrophoneActivationController();
  assert.throws(
    () => microphone.activate(" "),
    MicrophoneActivationError,
  );

  const result = microphone.activate("User started a voice command");
  assert.equal(result.active, true);
  assert.doesNotThrow(() => microphone.assertCanCapture());
});

test("deactivation immediately disables capture", () => {
  const microphone = new MicrophoneActivationController();
  microphone.activate("User initiated voice dictation");
  microphone.deactivate("User stopped voice dictation");

  assert.equal(microphone.isActive(), false);
  assert.throws(
    () => microphone.assertCanCapture(),
    MicrophoneActivationError,
  );
});
