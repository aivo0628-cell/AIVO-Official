import test from "node:test";
import assert from "node:assert/strict";
import { Scheduler, SchedulerError } from "../src/core/automation/scheduler.js";

test("scheduler runs only jobs due by the supplied time", async () => {
  const scheduler = new Scheduler();
  let count = 0;
  scheduler.schedule({
    id: "later",
    runAt: "2026-01-02T00:00:00.000Z",
    operation: () => {
      count += 1;
    },
  });

  assert.deepEqual(
    await scheduler.runDue(new Date("2026-01-01T00:00:00.000Z")),
    [],
  );
  await scheduler.runDue(new Date("2026-01-02T00:00:00.000Z"));
  assert.equal(count, 1);
  await scheduler.runDue(new Date("2027-01-01T00:00:00.000Z"));
  assert.equal(count, 1);
});

test("scheduler supports cancellation", async () => {
  const scheduler = new Scheduler();
  let count = 0;
  scheduler.schedule({
    id: "cancelled",
    runAt: "2026-01-01T00:00:00.000Z",
    operation: () => count++,
  });
  scheduler.cancel("cancelled");

  await scheduler.runDue(new Date("2027-01-01T00:00:00.000Z"));
  assert.equal(count, 0);
  assert.equal(scheduler.get("cancelled").cancelled, true);
});

test("scheduler validates dates and duplicates", () => {
  const scheduler = new Scheduler();
  assert.throws(
    () =>
      scheduler.schedule({
        id: "bad",
        runAt: "not-a-date",
        operation: () => {},
      }),
    SchedulerError,
  );
  scheduler.schedule({ id: "good", runAt: "2026-01-01T00:00:00.000Z", operation: () => {} });
  assert.throws(
    () =>
      scheduler.schedule({
        id: "good",
        runAt: "2026-01-02T00:00:00.000Z",
        operation: () => {},
      }),
    SchedulerError,
  );
});
