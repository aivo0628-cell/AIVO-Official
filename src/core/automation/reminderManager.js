import { randomUUID } from "node:crypto";

const RECURRENCES = new Set(["none", "daily", "weekly"]);
const KINDS = new Set(["reminder", "task"]);
const STATUSES = new Set(["pending", "completed"]);
const STATE_KEY = "reminders-and-tasks";

export class ReminderManagerError extends Error {
  constructor(message) {
    super(message);
    this.name = "ReminderManagerError";
  }
}

function toIsoDate(value, label) {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ReminderManagerError(`${label} must be a valid date`);
  }
  return date.toISOString();
}

function dateKey(value, timeZone) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(value));
  } catch (error) {
    if (error instanceof RangeError) {
      throw new ReminderManagerError("Time zone must be a valid IANA time zone");
    }
    throw error;
  }
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function advance(dueAt, recurrence) {
  const next = new Date(dueAt);
  if (recurrence === "daily") next.setUTCDate(next.getUTCDate() + 1);
  if (recurrence === "weekly") next.setUTCDate(next.getUTCDate() + 7);
  return next;
}

function isReminderRecord(record) {
  return record &&
    typeof record.id === "string" &&
    typeof record.title === "string" &&
    KINDS.has(record.kind) &&
    STATUSES.has(record.status) &&
    RECURRENCES.has(record.recurrence) &&
    (record.dueAt === null || (
      typeof record.dueAt === "string" &&
      !Number.isNaN(new Date(record.dueAt).getTime())
    )) &&
    (record.completedAt === null || (
      typeof record.completedAt === "string" &&
      !Number.isNaN(new Date(record.completedAt).getTime())
    )) &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string" &&
    Number.isSafeInteger(record.completionCount) &&
    record.completionCount >= 0 &&
    !(record.kind === "task" && record.recurrence !== "none") &&
    !(record.kind === "reminder" && record.dueAt === null);
}

export class ReminderManager {
  constructor({
    stateStore,
    stateKey = STATE_KEY,
    clock = () => new Date(),
    idFactory = randomUUID,
  } = {}) {
    if (
      !stateStore ||
      typeof stateStore.get !== "function" ||
      typeof stateStore.set !== "function"
    ) {
      throw new ReminderManagerError("A readable and writable state store is required");
    }
    if (typeof stateKey !== "string" || stateKey.trim().length === 0) {
      throw new ReminderManagerError("State key is required");
    }
    if (typeof clock !== "function" || typeof idFactory !== "function") {
      throw new ReminderManagerError("Clock and id factory must be functions");
    }
    this.stateStore = stateStore;
    this.stateKey = stateKey;
    this.clock = clock;
    this.idFactory = idFactory;
  }

  createReminder(input = {}) {
    this._assertInput(input, ["id", "title", "dueAt", "recurrence"]);
    const { id, title, dueAt, recurrence = "none" } = input;
    return this._create({ id, title, dueAt, recurrence, kind: "reminder" });
  }

  createTask(input = {}) {
    this._assertInput(input, ["id", "title", "dueAt"]);
    const { id, title, dueAt = null } = input;
    return this._create({ id, title, dueAt, recurrence: "none", kind: "task" });
  }

  _create({ id = this.idFactory(), title, dueAt, recurrence, kind }) {
    const records = this._readAll();
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new ReminderManagerError("Reminder id is required");
    }
    if (records.some((record) => record.id === id)) {
      throw new ReminderManagerError(`Reminder already exists: ${id}`);
    }
    if (typeof title !== "string" || title.trim().length === 0) {
      throw new ReminderManagerError("Reminder title is required");
    }
    if (!KINDS.has(kind) || !RECURRENCES.has(recurrence)) {
      throw new ReminderManagerError("Reminder kind or recurrence is invalid");
    }
    if (kind === "task" && recurrence !== "none") {
      throw new ReminderManagerError("Tasks cannot recur");
    }

    const now = this._now();
    const record = {
      id,
      title: title.trim(),
      kind,
      dueAt: dueAt === null ? null : toIsoDate(dueAt, "Due date"),
      recurrence,
      status: "pending",
      createdAt: now,
      updatedAt: now,
      completedAt: null,
      completionCount: 0,
    };
    if (kind === "reminder" && record.dueAt === null) {
      throw new ReminderManagerError("Reminder due date is required");
    }
    records.push(record);
    this._writeAll(records);
    return { ...record };
  }

  get(id) {
    const record = this._readAll().find((item) => item.id === id);
    return record ? { ...record } : null;
  }

  list({ kind, status } = {}) {
    if (kind !== undefined && !KINDS.has(kind)) {
      throw new ReminderManagerError("Kind filter is invalid");
    }
    if (status !== undefined && status !== "all" && !STATUSES.has(status)) {
      throw new ReminderManagerError("Status filter is invalid");
    }
    return this._readAll()
      .filter((record) => kind === undefined || record.kind === kind)
      .filter((record) => status === undefined || status === "all" || record.status === status)
      .sort((left, right) => {
        if (left.dueAt === null) return right.dueAt === null ? 0 : 1;
        if (right.dueAt === null) return -1;
        return left.dueAt.localeCompare(right.dueAt);
      })
      .map((record) => ({ ...record }));
  }

  update(id, changes) {
    if (!changes || typeof changes !== "object" || Array.isArray(changes)) {
      throw new ReminderManagerError("Changes must be an object");
    }
    const allowed = new Set(["title", "dueAt", "recurrence"]);
    const keys = Object.keys(changes);
    if (keys.length === 0 || keys.some((key) => !allowed.has(key))) {
      throw new ReminderManagerError("Changes contain no fields or unsupported fields");
    }

    const records = this._readAll();
    const record = records.find((item) => item.id === id);
    if (!record) throw new ReminderManagerError(`Reminder not found: ${id}`);

    const updated = { ...record };
    if (Object.hasOwn(changes, "title")) {
      if (typeof changes.title !== "string" || changes.title.trim().length === 0) {
        throw new ReminderManagerError("Reminder title is required");
      }
      updated.title = changes.title.trim();
    }
    if (Object.hasOwn(changes, "dueAt")) {
      if (changes.dueAt === null && record.kind === "reminder") {
        throw new ReminderManagerError("Reminder due date is required");
      }
      updated.dueAt = changes.dueAt === null
        ? null
        : toIsoDate(changes.dueAt, "Due date");
    }
    if (Object.hasOwn(changes, "recurrence")) {
      if (!RECURRENCES.has(changes.recurrence)) {
        throw new ReminderManagerError("Recurrence is invalid");
      }
      if (record.kind === "task" && changes.recurrence !== "none") {
        throw new ReminderManagerError("Tasks cannot recur");
      }
      updated.recurrence = changes.recurrence;
    }
    updated.updatedAt = this._now();
    records[records.indexOf(record)] = updated;
    this._writeAll(records);
    return { ...updated };
  }

  complete(id, completedAt = this.clock()) {
    const records = this._readAll();
    const index = records.findIndex((record) => record.id === id);
    if (index < 0) throw new ReminderManagerError(`Reminder not found: ${id}`);

    const record = records[index];
    if (record.status === "completed") {
      throw new ReminderManagerError(`Reminder is already completed: ${id}`);
    }
    const completedAtIso = toIsoDate(completedAt, "Completion date");
    const completedTime = new Date(completedAtIso).getTime();
    let updated = {
      ...record,
      completedAt: completedAtIso,
      completionCount: record.completionCount + 1,
      updatedAt: completedAtIso,
    };
    if (record.kind === "reminder" && record.recurrence !== "none") {
      if (new Date(record.dueAt).getTime() > completedTime) {
        throw new ReminderManagerError("A recurring reminder cannot be completed before it is due");
      }
      let nextDueAt = advance(record.dueAt, record.recurrence);
      while (nextDueAt.getTime() <= completedTime) {
        nextDueAt = advance(nextDueAt, record.recurrence);
      }
      updated = { ...updated, dueAt: nextDueAt.toISOString() };
    } else {
      updated.status = "completed";
    }
    records[index] = updated;
    this._writeAll(records);
    return { ...updated };
  }

  getDueReminders(now = this.clock()) {
    const nowIso = toIsoDate(now, "Current date");
    const nowTime = new Date(nowIso).getTime();
    return this._readAll()
      .filter((record) =>
        record.kind === "reminder" &&
        record.status === "pending" &&
        new Date(record.dueAt).getTime() <= nowTime
      )
      .sort((left, right) => left.dueAt.localeCompare(right.dueAt))
      .map((record) => ({ ...record }));
  }

  getDailySummary({ day = this.clock(), timeZone = "UTC" } = {}) {
    const today = dateKey(toIsoDate(day, "Summary date"), timeZone);
    const records = this._readAll();
    let dueCount = 0;
    let overdueCount = 0;
    let completedCount = 0;
    for (const record of records) {
      if (record.completedAt && dateKey(record.completedAt, timeZone) === today) {
        completedCount += 1;
      }
      if (record.status !== "pending" || record.dueAt === null) continue;
      const dueDay = dateKey(record.dueAt, timeZone);
      if (dueDay === today) dueCount += 1;
      if (dueDay < today) overdueCount += 1;
    }
    return { date: today, dueCount, overdueCount, completedCount };
  }

  _readAll() {
    const records = this.stateStore.get(this.stateKey);
    if (records === null) return [];
    if (!Array.isArray(records) || !records.every(isReminderRecord)) {
      throw new ReminderManagerError("Stored reminder data is invalid");
    }
    return records.map((record) => ({ ...record }));
  }

  _writeAll(records) {
    this.stateStore.set(this.stateKey, records);
  }

  _assertInput(input, allowedKeys) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new ReminderManagerError("Input must be an object");
    }
    const allowed = new Set(allowedKeys);
    if (Object.keys(input).some((key) => !allowed.has(key))) {
      throw new ReminderManagerError("Input contains unsupported fields");
    }
  }

  _now() {
    return toIsoDate(this.clock(), "Current time");
  }
}
