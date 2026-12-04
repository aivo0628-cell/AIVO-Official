import test from "node:test";
import assert from "node:assert/strict";
import {
  TerminalAutomation,
  TerminalAutomationError,
} from "../src/core/developer/terminalAutomation.js";

test("terminal automation requires an allowlisted executable", async () => {
  const terminal = new TerminalAutomation({ allowedExecutables: [process.execPath] });
  await assert.rejects(
    () => terminal.run({ executable: "definitely-not-allowed", args: [] }),
    TerminalAutomationError,
  );
});

test("terminal automation captures successful process output", async () => {
  const terminal = new TerminalAutomation({ allowedExecutables: [process.execPath] });
  const result = await terminal.run({
    executable: process.execPath,
    args: ["-e", "process.stdout.write('hello')"],
  });
  assert.equal(result.code, 0);
  assert.equal(result.stdout, "hello");
});

test("terminal automation rejects invalid arguments and timeouts", async () => {
  const terminal = new TerminalAutomation({ allowedExecutables: [process.execPath] });
  await assert.rejects(
    () => terminal.run({ executable: process.execPath, args: [123] }),
    TerminalAutomationError,
  );
  await assert.rejects(
    () => terminal.run({ executable: process.execPath, args: ["-e", "setTimeout(() => {}, 100)"], timeoutMs: 1 }),
    /timed out/,
  );
});
