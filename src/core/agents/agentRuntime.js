export class AgentRuntimeError extends Error {
  constructor(message) {
    super(message);
    this.name = "AgentRuntimeError";
  }
}

export class AgentRuntime {
  constructor({ capabilityManager = null } = {}) {
    this.capabilities = capabilityManager;
    this._agents = new Map();
  }

  register(agent) {
    if (!agent || typeof agent !== "object") {
      throw new AgentRuntimeError("Agent definition is required");
    }
    if (typeof agent.id !== "string" || agent.id.trim().length === 0) {
      throw new AgentRuntimeError("Agent id is required");
    }
    if (typeof agent.run !== "function") {
      throw new AgentRuntimeError("Agent must implement run()");
    }
    if (this._agents.has(agent.id)) {
      throw new AgentRuntimeError(`Agent already registered: ${agent.id}`);
    }
    this._agents.set(agent.id, agent);
  }

  async run({ agentId, input, principal = "local-user", context = {} }) {
    const agent = this._agents.get(agentId);
    if (!agent) {
      throw new AgentRuntimeError(`Agent not found: ${agentId}`);
    }
    if (agent.requiredCapabilities) {
      if (!this.capabilities) {
        throw new AgentRuntimeError("Agent capabilities require a capability manager");
      }
      for (const capability of agent.requiredCapabilities) {
        this.capabilities.require({
          principal,
          capability,
          reason: `Agent ${agentId} execution`,
        });
      }
    }
    return agent.run(input, { principal, context });
  }

  ids() {
    return [...this._agents.keys()];
  }

  unregister(agentId) {
    if (!this._agents.delete(agentId)) {
      throw new AgentRuntimeError(`Agent not found: ${agentId}`);
    }
  }
}
