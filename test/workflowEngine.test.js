import test from "node:test";
import assert from "node:assert/strict";
import { WorkflowEngine, WorkflowError } from "../src/core/workflows/workflowEngine.js";

test("workflow engine runs dependent steps in order", async () => {
  const engine = new WorkflowEngine();
  engine.register({
    id: "build",
    steps: [
      { id: "inspect", run: () => "inspected" },
      {
        id: "test",
        dependencies: ["inspect"],
        run: (_input, { results }) => `${results.inspect}-tested`,
      },
    ],
  });

  const outcome = await engine.run("build");
  assert.equal(outcome.results.test, "inspected-tested");
  assert.equal(outcome.statuses.test, "done");
});

test("workflow engine runs independent ready steps", async () => {
  const engine = new WorkflowEngine();
  engine.register({
    id: "parallel",
    steps: [
      { id: "a", run: () => 1 },
      { id: "b", run: () => 2 },
    ],
  });

  const outcome = await engine.run("parallel");
  assert.deepEqual(outcome.results, { a: 1, b: 2 });
});

test("workflow engine rejects unknown dependencies and failed steps", async () => {
  const engine = new WorkflowEngine();
  assert.throws(
    () =>
      engine.register({
        id: "bad-dependency",
        steps: [{ id: "a", dependencies: ["missing"], run: () => "x" }],
      }),
    WorkflowError,
  );
  assert.throws(
    () => engine.register({ id: "bad-dependency-2", steps: [] }),
    WorkflowError,
  );
  engine.register({
    id: "failed",
    steps: [{ id: "a", run: () => { throw new Error("Step failed"); } }],
  });
  await assert.rejects(() => engine.run("failed"), /Step failed/);
});
