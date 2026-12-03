export class PlanningError extends Error {
  constructor(message) {
    super(message);
    this.name = "PlanningError";
  }
}

export class TaskPlanner {
  constructor() {
    this._tasks = new Map();
  }

  add({ id, title, dependencies = [] }) {
    this._requireText(id, "id");
    this._requireText(title, "title");
    if (!Array.isArray(dependencies) || dependencies.some((value) => typeof value !== "string")) {
      throw new PlanningError("Dependencies must be an array of task ids");
    }
    if (this._tasks.has(id)) {
      throw new PlanningError(`Task already exists: ${id}`);
    }
    for (const dependency of dependencies) {
      if (!this._tasks.has(dependency)) {
        throw new PlanningError(`Unknown dependency: ${dependency}`);
      }
    }
    this._tasks.set(id, {
      id,
      title,
      dependencies: [...dependencies],
      status: "pending",
    });
  }

  ready() {
    return [...this._tasks.values()]
      .filter((task) =>
        task.status === "pending" &&
        task.dependencies.every((dependency) => this._tasks.get(dependency)?.status === "done"),
      )
      .map((task) => ({ ...task, dependencies: [...task.dependencies] }));
  }

  update(id, status) {
    const task = this._tasks.get(id);
    if (!task) throw new PlanningError(`Task not found: ${id}`);
    if (!["pending", "running", "done", "blocked"].includes(status)) {
      throw new PlanningError(`Invalid task status: ${status}`);
    }
    task.status = status;
  }

  get(id) {
    const task = this._tasks.get(id);
    return task ? { ...task, dependencies: [...task.dependencies] } : null;
  }

  list() {
    return [...this._tasks.values()].map((task) => ({
      ...task,
      dependencies: [...task.dependencies],
    }));
  }

  _requireText(value, field) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new PlanningError(`${field} is required`);
    }
  }
}
