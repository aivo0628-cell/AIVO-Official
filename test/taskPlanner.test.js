import test from "node:test";
import assert from "node:assert/strict";
import { TaskPlanner, PlanningError } from "../src/core/planning/taskPlanner.js";

test("planner exposes tasks only after dependencies complete", () => {
  const planner = new TaskPlanner();
  planner.add({ id: "inspect", title: "Inspect repository" });
  planner.add({ id: "implement", title: "Implement feature", dependencies: ["inspect"] });

  assert.deepEqual(planner.ready().map((task) => task.id), ["inspect"]);
  planner.update("inspect", "done");
  assert.deepEqual(planner.ready().map((task) => task.id), ["implement"]);
});

test("planner rejects unknown dependencies and duplicate tasks", () => {
  const planner = new TaskPlanner();
  assert.throws(
    () => planner.add({ id: "a", title: "A", dependencies: ["missing"] }),
    PlanningError,
  );
  planner.add({ id: "a", title: "A" });
  assert.throws(() => planner.add({ id: "a", title: "Duplicate" }), PlanningError);
});

test("planner supports explicit status transitions", () => {
  const planner = new TaskPlanner();
  planner.add({ id: "a", title: "A" });
  planner.update("a", "running");
  assert.equal(planner.get("a").status, "running");
  planner.update("a", "blocked");
  assert.equal(planner.get("a").status, "blocked");
  assert.throws(() => planner.update("a", "unknown"), PlanningError);
});
