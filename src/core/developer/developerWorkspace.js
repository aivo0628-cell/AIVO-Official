export class DeveloperWorkspaceError extends Error {
  constructor(message) {
    super(message);
    this.name = "DeveloperWorkspaceError";
  }
}

export class DeveloperWorkspace {
  constructor({ id, name }) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new DeveloperWorkspaceError("Workspace id is required");
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new DeveloperWorkspaceError("Workspace name is required");
    }
    this.id = id;
    this.name = name;
    this._files = new Map();
    this._tasks = new Map();
  }

  setFile(path, content) {
    if (typeof path !== "string" || path.trim().length === 0) {
      throw new DeveloperWorkspaceError("File path is required");
    }
    if (typeof content !== "string") {
      throw new DeveloperWorkspaceError("File content must be text");
    }
    this._files.set(path, content);
  }

  getFile(path) {
    return this._files.has(path) ? this._files.get(path) : null;
  }

  removeFile(path) {
    return this._files.delete(path);
  }

  addTask({ id, title, status = "pending" }) {
    if (typeof id !== "string" || id.trim().length === 0 ||
        typeof title !== "string" || title.trim().length === 0) {
      throw new DeveloperWorkspaceError("Task id and title are required");
    }
    if (!["pending", "running", "done", "blocked"].includes(status)) {
      throw new DeveloperWorkspaceError(`Invalid task status: ${status}`);
    }
    this._tasks.set(id, { id, title, status });
  }

  setTaskStatus(id, status) {
    const task = this._tasks.get(id);
    if (!task) throw new DeveloperWorkspaceError(`Task not found: ${id}`);
    if (!["pending", "running", "done", "blocked"].includes(status)) {
      throw new DeveloperWorkspaceError(`Invalid task status: ${status}`);
    }
    task.status = status;
  }

  filePaths() {
    return [...this._files.keys()];
  }

  tasks() {
    return [...this._tasks.values()].map((task) => ({ ...task }));
  }
}
