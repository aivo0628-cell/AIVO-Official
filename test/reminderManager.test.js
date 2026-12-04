import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  ReminderManager,
  ReminderManagerError,
} from "../src/core/automation/reminderManager.js";
import { PersistentStateStore } from "../src/core/storage/persistentStateStore.js";

function createMemoryStore() {
  const values = new Map();
  return {
    get: (key) => values.get(key) ?? null,
    set: (key, value) => values.set(key, structuredClone(value)),
  };
}

test("reminders and tasks persist across manager instances and can be edited", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "aivo-reminders-"));
  const filePath = path.join(directory, "state.json");
  try {
    const first = new ReminderManager({
      stateStore: new PersistentStateStore({
        passphrase: "test-passphrase-1234",
        filePath,
        namespace: "reminders",
      }),
      clock: () => new Date("2026-01-01T08:00:00.000Z"),
      idFactory: () => "unused",
    });
    first.createReminder({
      id: "water",
      title: "  Drink water  ",
      dueAt: "2026-01-01T09:00:00.000Z",
      recurrence: "daily",
    });
    first.createTask({ id: "report", title: "Write report" });

    const second = new ReminderManager({
      stateStore: new PersistentStateStore({
        passphrase: "test-passphrase-1234",
        filePath,
        namespace: "reminders",
      }),
    });
    assert.equal(second.get("water").title, "Drink water");
    second.update("report", { title: "Finish report" });
    assert.equal(second.get("report").title, "Finish report");
    assert.deepEqual(second.list({ kind: "task" }).map(({ id }) => id), ["report"]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("recurring reminders advance past missed occurrences without duplicate alerts", () => {
  const manager = new ReminderManager({
    stateStore: createMemoryStore(),
    clock: () => new Date("2026-01-03T10:00:00.000Z"),
  });
  manager.createReminder({
    id: "daily",
    title: "Daily review",
    dueAt: "2026-01-01T09:00:00.000Z",
    recurrence: "daily",
  });

  assert.equal(manager.getDueReminders().length, 1);
  const completed = manager.complete("daily");
  assert.equal(completed.status, "pending");
  assert.equal(completed.completionCount, 1);
  assert.equal(completed.dueAt, "2026-01-04T09:00:00.000Z");
  assert.equal(manager.getDueReminders().length, 0);
  assert.equal(
    manager.getDueReminders(new Date("2026-01-04T09:00:00.000Z")).length,
    1,
  );
});

test("daily summary counts due, overdue, and completed entries by time zone", () => {
  const now = new Date("2026-05-10T12:00:00.000Z");
  const manager = new ReminderManager({
    stateStore: createMemoryStore(),
    clock: () => now,
  });
  manager.createReminder({
    id: "today",
    title: "Today's reminder",
    dueAt: "2026-05-10T09:00:00.000Z",
  });
  manager.createReminder({
    id: "late",
    title: "Overdue reminder",
    dueAt: "2026-05-09T09:00:00.000Z",
  });
  manager.createTask({
    id: "task",
    title: "Flexible task",
    dueAt: "2026-05-10T15:00:00.000Z",
  });
  manager.complete("today");

  assert.deepEqual(
    manager.getDailySummary({ day: now, timeZone: "UTC" }),
    {
      date: "2026-05-10",
      dueCount: 1,
      overdueCount: 1,
      completedCount: 1,
    },
  );
  assert.throws(
    () => manager.getDailySummary({ day: now, timeZone: "Invalid/Zone" }),
    ReminderManagerError,
  );
});

test("manager rejects invalid reminders, unsupported edits, and early recurring completion", () => {
  const manager = new ReminderManager({
    stateStore: createMemoryStore(),
    clock: () => new Date("2026-01-01T08:00:00.000Z"),
  });
  assert.throws(
    () => manager.createReminder({ id: "empty", title: " ", dueAt: "2026-01-01" }),
    ReminderManagerError,
  );
  assert.throws(
    () => manager.createReminder({ id: "bad-date", title: "Bad", dueAt: "not-a-date" }),
    ReminderManagerError,
  );
  assert.throws(
    () => manager.createReminder({
      id: "bad-repeat",
      title: "Bad recurrence",
      dueAt: "2026-01-01T09:00:00.000Z",
      recurrence: "monthly",
    }),
    ReminderManagerError,
  );
  assert.throws(
    () => manager.createTask({ id: "bad-task", title: "Task", recurrence: "daily" }),
    ReminderManagerError,
  );

  manager.createReminder({
    id: "weekly",
    title: "Weekly review",
    dueAt: "2026-01-01T09:00:00.000Z",
    recurrence: "weekly",
  });
  assert.throws(() => manager.update("weekly", { status: "completed" }), ReminderManagerError);
  assert.throws(() => manager.complete("weekly"), ReminderManagerError);
});
