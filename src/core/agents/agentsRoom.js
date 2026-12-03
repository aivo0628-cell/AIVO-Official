export class AgentsRoomError extends Error {
  constructor(message) {
    super(message);
    this.name = "AgentsRoomError";
  }
}

export class AgentsRoom {
  constructor({ runtime }) {
    if (!runtime || typeof runtime.run !== "function") {
      throw new AgentsRoomError("An agent runtime is required");
    }
    this.runtime = runtime;
    this._members = new Map();
  }

  join({ id, name, role = "assistant" }) {
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new AgentsRoomError("Agent id is required");
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new AgentsRoomError("Agent name is required");
    }
    if (this._members.has(id)) {
      throw new AgentsRoomError(`Agent already in room: ${id}`);
    }
    this._members.set(id, { id, name, role, status: "idle" });
  }

  setStatus(id, status) {
    const member = this._members.get(id);
    if (!member) throw new AgentsRoomError(`Agent not in room: ${id}`);
    if (!["idle", "running", "blocked", "done"].includes(status)) {
      throw new AgentsRoomError(`Invalid agent status: ${status}`);
    }
    member.status = status;
  }

  async submit({ agentId, input, principal = "local-user" }) {
    if (!this._members.has(agentId)) {
      throw new AgentsRoomError(`Agent not in room: ${agentId}`);
    }
    this.setStatus(agentId, "running");
    try {
      const result = await this.runtime.run({ agentId, input, principal });
      this.setStatus(agentId, "done");
      return result;
    } catch (error) {
      this.setStatus(agentId, "blocked");
      throw error;
    }
  }

  list() {
    return [...this._members.values()].map((member) => ({ ...member }));
  }
}
