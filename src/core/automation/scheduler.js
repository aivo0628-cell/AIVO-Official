export class SchedulerError extends Error {
  constructor(message) {
    super(message);
    this.name = "SchedulerError";
  }
}

export class Scheduler {
  constructor() {
    this._jobs = new Map();
  }

  schedule({ id, runAt, operation }) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new SchedulerError("Schedule id is required");
    }
    if (!runAt || Number.isNaN(new Date(runAt).getTime())) {
      throw new SchedulerError("Valid runAt date is required");
    }
    if (typeof operation !== "function") {
      throw new SchedulerError("Schedule operation must be a function");
    }
    if (this._jobs.has(id)) {
      throw new SchedulerError(`Schedule already exists: ${id}`);
    }
    this._jobs.set(id, {
      id,
      runAt: new Date(runAt).toISOString(),
      operation,
      cancelled: false,
      ran: false,
    });
  }

  async runDue(now = new Date()) {
    const results = [];
    for (const job of this._jobs.values()) {
      if (
        !job.cancelled &&
        !job.ran &&
        new Date(job.runAt).getTime() <= now.getTime()
      ) {
        job.ran = true;
        results.push(await job.operation());
      }
    }
    return results;
  }

  cancel(id) {
    const job = this._jobs.get(id);
    if (!job) throw new SchedulerError(`Schedule not found: ${id}`);
    job.cancelled = true;
  }

  get(id) {
    const job = this._jobs.get(id);
    return job
      ? {
          id: job.id,
          runAt: job.runAt,
          cancelled: job.cancelled,
          ran: job.ran,
        }
      : null;
  }

  ids() {
    return [...this._jobs.keys()];
  }
}
