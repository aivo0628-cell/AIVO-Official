import test from "node:test";
import assert from "node:assert/strict";
import {
  ApplicationShell,
  PlatformShellError,
} from "../src/platform/applicationShell.js";

test("application shell requires a platform adapter", () => {
  assert.throws(() => new ApplicationShell(), PlatformShellError);
});

test("shell lifecycle starts and stops through the adapter", async () => {
  let stopReason = null;
  const platform = {
    name: "test",
    async start() {},
    async stop(reason) {
      stopReason = reason;
    },
  };
  const shell = new ApplicationShell({ platform });

  assert.equal(await shell.start(), "running");
  assert.deepEqual(shell.status(), { platform: "test", state: "running" });
  assert.equal(await shell.stop("Test shutdown"), "stopped");
  assert.equal(stopReason, "Test shutdown");
});

test("shell rejects invalid stop reasons", async () => {
  const shell = new ApplicationShell({
    platform: { name: "test" },
  });
  await shell.start();
  await assert.rejects(
    () => shell.stop(" "),
    PlatformShellError,
  );
});
