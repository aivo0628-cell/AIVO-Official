export class WorkflowError extends Error {
  constructor(message) {
    super(message);
    this.name = "WorkflowError";
  }
}

export class WorkflowEngine {
  constructor() {
    this._workflows = new Map();
  }

  register(workflow) {
    if (!workflow || typeof workflow !== "object") {
      throw new WorkflowError("Workflow definition is required");
    }
    if (typeof workflow.id !== "string" || workflow.id.trim().length === 0) {
      throw new WorkflowError("Workflow id is required");
    }
    if (!Array.isArray(workflow.steps) || workflow.steps.length === 0) {
      throw new WorkflowError("Workflow must contain steps");
    }
    if (this._workflows.has(workflow.id)) {
      throw new WorkflowError(`Workflow already registered: ${workflow.id}`);
    }

    const ids = new Set();
    for (const step of workflow.steps) {
      if (!step || typeof step.id !== "string" || step.id.trim().length === 0) {
        throw new WorkflowError("Every workflow step requires an id");
      }
      if (typeof step.run !== "function") {
        throw new WorkflowError(`Workflow step must implement run(): ${step.id}`);
      }
      if (ids.has(step.id)) {
        throw new WorkflowError(`Duplicate workflow step: ${step.id}`);
      }
      ids.add(step.id);
    }
    for (const step of workflow.steps) {
      for (const dependency of step.dependencies || []) {
        if (!ids.has(dependency)) {
          throw new WorkflowError(`Unknown workflow dependency: ${dependency}`);
        }
      }
    }
    this._workflows.set(workflow.id, workflow);
  }

  async run(workflowId, input = {}) {
    const workflow = this._workflows.get(workflowId);
    if (!workflow) throw new WorkflowError(`Workflow not found: ${workflowId}`);

    const remaining = new Map(workflow.steps.map((step) => [step.id, step]));
    const results = {};
    const statuses = Object.fromEntries(
      workflow.steps.map((step) => [step.id, "pending"]),
    );

    while (remaining.size > 0) {
      const ready = [...remaining.values()].filter((step) =>
        (step.dependencies || []).every((dependency) => statuses[dependency] === "done"),
      );
      if (ready.length === 0) {
        throw new WorkflowError(`Workflow deadlock or blocked dependency: ${workflowId}`);
      }

      for (const step of ready) statuses[step.id] = "running";
      try {
        const completed = await Promise.all(
          ready.map(async (step) => {
            const result = await step.run(input, { results, statuses });
            results[step.id] = result;
            statuses[step.id] = "done";
            remaining.delete(step.id);
            return step.id;
          }),
        );
        if (completed.length === 0) {
          throw new WorkflowError(`Workflow made no progress: ${workflowId}`);
        }
      } catch (error) {
        for (const step of ready) {
          if (statuses[step.id] === "running") statuses[step.id] = "failed";
        }
        throw error;
      }
    }

    return { workflowId, results, statuses };
  }
}
