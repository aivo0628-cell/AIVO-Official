export class IntelligenceError extends Error {
  constructor(message) {
    super(message);
    this.name = "IntelligenceError";
  }
}

export class IntelligenceRuntime {
  constructor() {
    this._providers = new Map();
  }

  register(provider) {
    if (!provider || typeof provider !== "object") {
      throw new IntelligenceError("Provider definition is required");
    }
    if (typeof provider.id !== "string" || provider.id.trim().length === 0) {
      throw new IntelligenceError("Provider id is required");
    }
    if (typeof provider.complete !== "function") {
      throw new IntelligenceError("Provider must implement complete()");
    }
    if (this._providers.has(provider.id)) {
      throw new IntelligenceError(`Provider is already registered: ${provider.id}`);
    }
    this._providers.set(provider.id, provider);
  }

  async complete({ providerId = null, prompt, options = {} }) {
    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      throw new IntelligenceError("Prompt is required");
    }
    const provider = providerId
      ? this._providers.get(providerId)
      : [...this._providers.values()][0];
    if (!provider) {
      throw new IntelligenceError(
        providerId ? `Unknown provider: ${providerId}` : "No intelligence provider registered",
      );
    }
    const result = await provider.complete({ prompt, options });
    if (!result || typeof result !== "object" || typeof result.text !== "string") {
      throw new IntelligenceError("Provider returned an invalid completion");
    }
    return { providerId: provider.id, text: result.text, metadata: result.metadata || {} };
  }

  async completeWithFallback({ providerIds = [], prompt, options = {} }) {
    if (!Array.isArray(providerIds) || providerIds.length === 0) {
      throw new IntelligenceError("Fallback provider order is required");
    }
    const failures = [];
    for (const providerId of providerIds) {
      try {
        return await this.complete({ providerId, prompt, options });
      } catch (error) {
        failures.push({
          providerId,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    throw new IntelligenceError(
      `All fallback providers failed: ${JSON.stringify(failures)}`,
    );
  }

  providers() {
    return [...this._providers.keys()];
  }
}
